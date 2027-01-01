import { sql } from "@/lib/db";

export type PlanTier = "free" | "pro" | "team";
export type BillingCycle = "monthly" | "yearly";

export const QUOTA_LIMITS = {
  FREE_TOTAL_USES: parseInt(process.env.FREE_TOTAL_USES || "5", 10),
  MAX_DAILY_QUESTIONS: parseInt(process.env.MAX_DAILY_QUESTIONS || "500", 10),
  MAX_DAILY_UPLOADS: parseInt(process.env.MAX_DAILY_UPLOADS || "50", 10),
  MAX_FILE_BYTES: 10 * 1024 * 1024, // 10 MB limit for Free tier
  MAX_PRO_FILE_BYTES: 100 * 1024 * 1024, // 100 MB limit for Pro/Team plans
  MAX_PDF_PAGES: 100,
};

export interface QuotaStatus {
  allowed: boolean;
  used: number;
  limit: number;
  remaining: number;
  resetMessage: string;
}

export interface UsageSummary {
  plan: PlanTier;
  billingCycle: BillingCycle | null;
  totalUsed: number;
  totalLimit: number;
  questionsUsed: number;
  questionsLimit: number;
  uploadsUsed: number;
  uploadsLimit: number;
}

/** Pure quota evaluator shared across AI question and upload checks. */
export function evaluateQuotaStatus(params: {
  plan: PlanTier;
  totalUsed: number;
  dailyUsed: number;
  freeLimit?: number;
  proDailyLimit: number;
}): QuotaStatus {
  const freeLimit = params.freeLimit ?? QUOTA_LIMITS.FREE_TOTAL_USES;
  if (params.plan === "free") {
    const remaining = Math.max(0, freeLimit - params.totalUsed);
    if (params.totalUsed >= freeLimit) {
      return {
        allowed: false,
        used: params.totalUsed,
        limit: freeLimit,
        remaining: 0,
        resetMessage: `You have used all ${freeLimit} free uses. Upgrade to a Monthly or Yearly plan to continue.`,
      };
    }
    return {
      allowed: true,
      used: params.totalUsed,
      limit: freeLimit,
      remaining,
      resetMessage: `${remaining} of ${freeLimit} free uses remaining.`,
    };
  }

  const remaining = Math.max(0, params.proDailyLimit - params.dailyUsed);
  if (params.dailyUsed >= params.proDailyLimit) {
    return {
      allowed: false,
      used: params.dailyUsed,
      limit: params.proDailyLimit,
      remaining: 0,
      resetMessage: `Daily plan limit of ${params.proDailyLimit} reached. Quota resets at midnight UTC.`,
    };
  }
  return {
    allowed: true,
    used: params.dailyUsed,
    limit: params.proDailyLimit,
    remaining,
    resetMessage: "Quota resets at midnight UTC.",
  };
}

async function getUserPlanAndUsageCounts(userId: string): Promise<{
  plan: PlanTier;
  billingCycle: BillingCycle | null;
  totalUsed: number;
  todayQuestions: number;
  todayUploads: number;
}> {
  const today = new Date().toISOString().split("T")[0];
  const [profileRows, usageRows] = await Promise.all([
    sql`SELECT preferences FROM profiles WHERE user_id = ${userId} LIMIT 1`,
    sql`
      SELECT
        COALESCE(SUM(ai_questions_count + uploads_count), 0)::int AS total_used,
        COALESCE(SUM(CASE WHEN date = ${today} THEN ai_questions_count ELSE 0 END), 0)::int AS today_questions,
        COALESCE(SUM(CASE WHEN date = ${today} THEN uploads_count ELSE 0 END), 0)::int AS today_uploads
      FROM usage_counters
      WHERE user_id = ${userId}
    `,
  ]);

  const prefs = (profileRows[0]?.preferences as Record<string, unknown> | undefined) || {};
  const rawPlan = prefs.plan;
  const plan: PlanTier = rawPlan === "pro" || rawPlan === "team" ? rawPlan : "free";
  const rawCycle = prefs.billingCycle;
  const billingCycle: BillingCycle | null =
    plan === "free" ? null : rawCycle === "yearly" ? "yearly" : "monthly";

  return {
    plan,
    billingCycle,
    totalUsed: Number(usageRows[0]?.total_used || 0),
    todayQuestions: Number(usageRows[0]?.today_questions || 0),
    todayUploads: Number(usageRows[0]?.today_uploads || 0),
  };
}

/**
 * Checks and increments AI usage (5 total free uses on Free plan; daily cap on paid plans).
 */
export async function checkAndIncrementQuestionQuota(userId: string): Promise<QuotaStatus> {
  const today = new Date().toISOString().split("T")[0];
  const state = await getUserPlanAndUsageCounts(userId);
  const status = evaluateQuotaStatus({
    plan: state.plan,
    totalUsed: state.totalUsed,
    dailyUsed: state.todayQuestions,
    proDailyLimit: QUOTA_LIMITS.MAX_DAILY_QUESTIONS,
  });

  if (!status.allowed) {
    return status;
  }

  await sql`
    INSERT INTO usage_counters (id, user_id, date, ai_questions_count, uploads_count)
    VALUES (${`${userId}_${today}`}, ${userId}, ${today}, 1, 0)
    ON CONFLICT (user_id, date) DO UPDATE
    SET ai_questions_count = usage_counters.ai_questions_count + 1;
  `;

  const nextUsed = status.used + 1;
  return {
    allowed: true,
    used: nextUsed,
    limit: status.limit,
    remaining: Math.max(0, status.limit - nextUsed),
    resetMessage: status.resetMessage,
  };
}

/**
 * Checks upload eligibility without incrementing (document creation increments upload usage).
 */
export async function getUploadQuotaStatus(
  userId: string,
  fileSizeBytes = 0
): Promise<QuotaStatus> {
  const state = await getUserPlanAndUsageCounts(userId);
  const maxFileBytes =
    state.plan === "free" ? QUOTA_LIMITS.MAX_FILE_BYTES : QUOTA_LIMITS.MAX_PRO_FILE_BYTES;
  const maxMb = Math.round(maxFileBytes / (1024 * 1024));

  if (fileSizeBytes > maxFileBytes) {
    return {
      allowed: false,
      used: state.plan === "free" ? state.totalUsed : state.todayUploads,
      limit: state.plan === "free" ? QUOTA_LIMITS.FREE_TOTAL_USES : QUOTA_LIMITS.MAX_DAILY_UPLOADS,
      remaining: 0,
      resetMessage: `File exceeds maximum allowed size of ${maxMb} MB (${(fileSizeBytes / (1024 * 1024)).toFixed(1)} MB uploaded).`,
    };
  }

  return evaluateQuotaStatus({
    plan: state.plan,
    totalUsed: state.totalUsed,
    dailyUsed: state.todayUploads,
    proDailyLimit: QUOTA_LIMITS.MAX_DAILY_UPLOADS,
  });
}

/**
 * Checks and increments upload usage (counted against the 5-use Free cap on Free plan).
 */
export async function checkAndIncrementUploadQuota(
  userId: string,
  fileSizeBytes: number
): Promise<QuotaStatus> {
  const today = new Date().toISOString().split("T")[0];
  const status = await getUploadQuotaStatus(userId, fileSizeBytes);
  if (!status.allowed) {
    return status;
  }

  await sql`
    INSERT INTO usage_counters (id, user_id, date, ai_questions_count, uploads_count, storage_bytes)
    VALUES (${`${userId}_${today}`}, ${userId}, ${today}, 0, 1, ${fileSizeBytes})
    ON CONFLICT (user_id, date) DO UPDATE
    SET uploads_count = usage_counters.uploads_count + 1,
        storage_bytes = usage_counters.storage_bytes + ${fileSizeBytes};
  `;

  const nextUsed = status.used + 1;
  return {
    allowed: true,
    used: nextUsed,
    limit: status.limit,
    remaining: Math.max(0, status.limit - nextUsed),
    resetMessage: status.resetMessage,
  };
}

/** Records uploaded bytes without incrementing document count (document creation counts the upload). */
export async function recordStorageBytes(userId: string, fileSizeBytes: number): Promise<void> {
  const today = new Date().toISOString().split("T")[0];
  await sql`
    INSERT INTO usage_counters (id, user_id, date, ai_questions_count, uploads_count, storage_bytes)
    VALUES (${`${userId}_${today}`}, ${userId}, ${today}, 0, 0, ${fileSizeBytes})
    ON CONFLICT (user_id, date) DO UPDATE
    SET storage_bytes = usage_counters.storage_bytes + ${fileSizeBytes};
  `;
}

/**
 * Returns current plan and usage summary for the authenticated user.
 */
export async function getUserDailyUsage(userId: string): Promise<UsageSummary> {
  const state = await getUserPlanAndUsageCounts(userId);
  if (state.plan === "free") {
    const freeLimit = QUOTA_LIMITS.FREE_TOTAL_USES;
    return {
      plan: "free",
      billingCycle: null,
      totalUsed: state.totalUsed,
      totalLimit: freeLimit,
      questionsUsed: state.totalUsed,
      questionsLimit: freeLimit,
      uploadsUsed: state.totalUsed,
      uploadsLimit: freeLimit,
    };
  }

  return {
    plan: state.plan,
    billingCycle: state.billingCycle,
    totalUsed: state.totalUsed,
    totalLimit: QUOTA_LIMITS.MAX_DAILY_QUESTIONS,
    questionsUsed: state.todayQuestions,
    questionsLimit: QUOTA_LIMITS.MAX_DAILY_QUESTIONS,
    uploadsUsed: state.todayUploads,
    uploadsLimit: QUOTA_LIMITS.MAX_DAILY_UPLOADS,
  };
}
