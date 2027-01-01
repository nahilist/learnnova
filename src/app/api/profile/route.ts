import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireAuthUser } from "@/lib/auth/session";
import { getUserDailyUsage } from "@/lib/quotas";

export async function GET() {
  try {
    const authCheck = await requireAuthUser();
    if (authCheck.errorResponse) {
      return authCheck.errorResponse;
    }
    const { user } = authCheck;

    const rows = await sql`
      SELECT id, email, name, study_streak as "studyStreak", preferences, created_at as "createdAt"
      FROM profiles
      WHERE user_id = ${user.id}
    `;

    const usage = await getUserDailyUsage(user.id);

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      profile: rows[0] || {
        studyStreak: 1,
        preferences: {},
      },
      usage,
    });
  } catch (error) {
    console.error("Profile GET error:", error);
    return NextResponse.json({ error: "Failed to load profile" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const authCheck = await requireAuthUser();
    if (authCheck.errorResponse) {
      return authCheck.errorResponse;
    }
    const { user } = authCheck;

    const body = (await request.json()) as {
      preferences?: Record<string, unknown>;
      plan?: unknown;
      billingCycle?: unknown;
    };

    const patch: Record<string, unknown> = {};
    if (body.preferences && typeof body.preferences === "object" && !Array.isArray(body.preferences)) {
      for (const [k, v] of Object.entries(body.preferences)) {
        if (k !== "plan" && k !== "billingCycle" && k !== "planUpdatedAt") {
          patch[k] = v;
        }
      }
    }

    if (body.plan !== undefined) {
      if (body.plan !== "free" && body.plan !== "pro" && body.plan !== "team") {
        return NextResponse.json({ error: "Invalid plan selection." }, { status: 400 });
      }
      // shortcut: activates Monthly/Yearly plan directly in Postgres profiles.preferences without payment checkout; wire Stripe Checkout and webhook before live billing
      patch.plan = body.plan;
      if (body.plan === "free") {
        patch.billingCycle = null;
      } else {
        if (body.billingCycle !== "monthly" && body.billingCycle !== "yearly") {
          return NextResponse.json(
            { error: "Please choose a monthly or yearly billing cycle." },
            { status: 400 }
          );
        }
        patch.billingCycle = body.billingCycle;
      }
      patch.planUpdatedAt = new Date().toISOString();
    }

    const patchJson = JSON.stringify(patch);
    await sql`
      INSERT INTO profiles (id, user_id, email, name, study_streak, preferences, last_active_date)
      VALUES (${user.id}, ${user.id}, ${user.email}, ${user.name || null}, 1, ${patchJson}::jsonb, CURRENT_DATE)
      ON CONFLICT (user_id) DO UPDATE
      SET preferences = COALESCE(profiles.preferences, '{}'::jsonb) || ${patchJson}::jsonb,
          updated_at = NOW()
    `;

    const usage = await getUserDailyUsage(user.id);
    return NextResponse.json({ success: true, usage });
  } catch (error) {
    console.error("Profile POST error:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
