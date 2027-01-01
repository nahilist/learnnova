import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { storage } from "@/lib/storage";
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
      name?: unknown;
      preferences?: Record<string, unknown>;
      plan?: unknown;
      billingCycle?: unknown;
    };

    const updatedName =
      typeof body.name === "string" && body.name.trim().length > 0
        ? body.name.trim().slice(0, 120)
        : null;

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
      VALUES (${user.id}, ${user.id}, ${user.email}, ${updatedName || user.name || null}, 1, ${patchJson}::jsonb, CURRENT_DATE)
      ON CONFLICT (user_id) DO UPDATE
      SET name = COALESCE(${updatedName}, profiles.name),
          preferences = COALESCE(profiles.preferences, '{}'::jsonb) || ${patchJson}::jsonb,
          updated_at = NOW()
    `;

    const usage = await getUserDailyUsage(user.id);
    return NextResponse.json({ success: true, usage });
  } catch (error) {
    console.error("Profile POST error:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const authCheck = await requireAuthUser();
    if (authCheck.errorResponse) {
      return authCheck.errorResponse;
    }
    const { user } = authCheck;

    const docs = await sql`
      SELECT storage_key, file_url FROM documents WHERE user_id = ${user.id}
    `;
    const storagePrefix = `uploads/${user.id}/`;
    for (const row of docs) {
      let key = row.storage_key as string | null;
      if (!key && typeof row.file_url === "string") {
        const idx = row.file_url.indexOf(storagePrefix);
        if (idx !== -1) {
          key = decodeURIComponent(row.file_url.slice(idx).split("?")[0]);
        }
      }
      if (key) {
        try {
          await storage.delete(key);
        } catch (err) {
          console.warn(`Storage cleanup warning during account deletion (${key}):`, err);
        }
      }
    }

    // shortcut: removes all user-owned workspace rows, storage files, and profile row, then client signs out; managed Neon Auth identity record requires Better Auth admin removal if full auth deletion is needed
    await sql`DELETE FROM messages WHERE user_id = ${user.id}`;
    await sql`DELETE FROM chats WHERE user_id = ${user.id}`;
    await sql`DELETE FROM flashcard_reviews WHERE user_id = ${user.id}`;
    await sql`DELETE FROM flashcards WHERE user_id = ${user.id}`;
    await sql`DELETE FROM flashcard_sets WHERE user_id = ${user.id}`;
    await sql`DELETE FROM quiz_attempts WHERE user_id = ${user.id}`;
    await sql`
      DELETE FROM quiz_questions
      WHERE quiz_id IN (SELECT id FROM quizzes WHERE user_id = ${user.id})
    `;
    await sql`DELETE FROM quizzes WHERE user_id = ${user.id}`;
    await sql`DELETE FROM notes WHERE user_id = ${user.id}`;
    await sql`DELETE FROM summaries WHERE user_id = ${user.id}`;
    await sql`DELETE FROM document_chunks WHERE user_id = ${user.id}`;
    await sql`DELETE FROM processing_jobs WHERE user_id = ${user.id}`;
    await sql`DELETE FROM documents WHERE user_id = ${user.id}`;
    await sql`DELETE FROM spaces WHERE user_id = ${user.id}`;
    await sql`DELETE FROM usage_counters WHERE user_id = ${user.id}`;
    await sql`DELETE FROM profiles WHERE user_id = ${user.id}`;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Profile DELETE error:", error);
    return NextResponse.json({ error: "Failed to delete account data" }, { status: 500 });
  }
}
