import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireAuthUser } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  try {
    const authCheck = await requireAuthUser();
    if (authCheck.errorResponse) {
      return authCheck.errorResponse;
    }
    const { user } = authCheck;

    const { searchParams } = new URL(request.url);
    const documentId = searchParams.get("documentId");
    if (!documentId) {
      return NextResponse.json({ error: "documentId is required" }, { status: 400 });
    }

    const rows = await sql`
      SELECT id, document_id as "documentId", overview, key_ideas as "keyIdeas",
             definitions, headings, detail_level as "detailLevel", created_at as "createdAt"
      FROM summaries
      WHERE user_id = ${user.id} AND document_id = ${documentId}
      ORDER BY created_at DESC
      LIMIT 1
    `;

    return NextResponse.json({ summary: rows[0] || null });
  } catch (error) {
    console.error("Summaries GET error:", error);
    return NextResponse.json({ error: "Failed to load summary" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const authCheck = await requireAuthUser();
    if (authCheck.errorResponse) {
      return authCheck.errorResponse;
    }
    const { user } = authCheck;

    const body = await request.json();
    const { documentId, overview, keyIdeas, definitions, headings, detailLevel } = body;

    if (!documentId || !overview) {
      return NextResponse.json({ error: "documentId and overview are required" }, { status: 400 });
    }

    const docCheck = await sql`
      SELECT id FROM documents WHERE id = ${documentId} AND user_id = ${user.id}
    `;
    if (docCheck.length === 0) {
      return NextResponse.json({ error: "Document not found or access denied" }, { status: 404 });
    }

    const summaryId = `sum-${documentId}-${user.id.slice(0, 8)}`;
    const ideasJson = JSON.stringify(Array.isArray(keyIdeas) ? keyIdeas : []);
    const defsJson = JSON.stringify(Array.isArray(definitions) ? definitions : []);
    const headingsJson = JSON.stringify(Array.isArray(headings) ? headings : []);

    await sql`
      INSERT INTO summaries (id, document_id, user_id, overview, key_ideas, definitions, headings, detail_level)
      VALUES (
        ${summaryId},
        ${documentId},
        ${user.id},
        ${overview},
        ${ideasJson}::jsonb,
        ${defsJson}::jsonb,
        ${headingsJson}::jsonb,
        ${detailLevel || "standard"}
      )
      ON CONFLICT (id) DO UPDATE SET
        overview = EXCLUDED.overview,
        key_ideas = EXCLUDED.key_ideas,
        definitions = EXCLUDED.definitions,
        headings = EXCLUDED.headings,
        detail_level = EXCLUDED.detail_level;
    `;

    return NextResponse.json({
      success: true,
      summary: {
        id: summaryId,
        documentId,
        overview,
        keyIdeas: Array.isArray(keyIdeas) ? keyIdeas : [],
        definitions: Array.isArray(definitions) ? definitions : [],
        headings: Array.isArray(headings) ? headings : [],
      },
    });
  } catch (error) {
    console.error("Summaries POST error:", error);
    return NextResponse.json({ error: "Failed to save summary" }, { status: 500 });
  }
}
