import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { storage } from "@/lib/storage";
import { requireAuthUser } from "@/lib/auth/session";
import { checkAndIncrementUploadQuota } from "@/lib/quotas";
import { DocumentItem } from "@/lib/workspace";

export async function POST(request: NextRequest) {
  try {
    const authCheck = await requireAuthUser();
    if (authCheck.errorResponse) {
      return authCheck.errorResponse;
    }
    const { user } = authCheck;

    const body = await request.json();
    const document: DocumentItem & { storageKey?: string; pageCount?: number; charCount?: number } =
      body.document || body;

    if (!document || !document.title) {
      return NextResponse.json({ error: "Document payload with title is required" }, { status: 400 });
    }

    const docId = document.id || `doc-${Date.now()}`;
    const docType = document.type || "pdf";
    const space = document.space || "Personal Workspace";
    const dateStr = document.date || "Just now";
    const pagesOrDuration = document.pagesOrDuration || "1 page";
    const summaryText = document.summaryText || "";
    const fileUrl = document.fileUrl || null;
    const storageKey = document.storageKey || null;
    const pageCount = document.pageCount ?? 1;
    const charCount = document.charCount ?? 0;
    const status = document.status || "ready";

    const existingRows = await sql`
      SELECT id FROM documents WHERE id = ${docId} AND user_id = ${user.id}
    `;
    const isNewDoc = existingRows.length === 0;

    if (isNewDoc) {
      const quota = await checkAndIncrementUploadQuota(user.id, 0);
      if (!quota.allowed) {
        return NextResponse.json(
          { error: quota.resetMessage, upgradeRequired: true },
          { status: 429 }
        );
      }
    }

    const matchingSpaces = await sql`
      SELECT id FROM spaces WHERE user_id = ${user.id} AND title = ${space} LIMIT 1
    `;
    const spaceId = matchingSpaces.length > 0 ? (matchingSpaces[0].id as string) : null;

    await sql`
      INSERT INTO documents (
        id, user_id, space_id, title, type, space, date, pages_or_duration,
        summary_text, file_url, storage_key, page_count, char_count, status
      )
      VALUES (
        ${docId},
        ${user.id},
        ${spaceId},
        ${document.title},
        ${docType},
        ${space},
        ${dateStr},
        ${pagesOrDuration},
        ${summaryText},
        ${fileUrl},
        ${storageKey},
        ${pageCount},
        ${charCount},
        ${status}
      )
      ON CONFLICT (id) DO UPDATE SET
        space_id = COALESCE(EXCLUDED.space_id, documents.space_id),
        title = EXCLUDED.title,
        type = EXCLUDED.type,
        space = EXCLUDED.space,
        date = EXCLUDED.date,
        pages_or_duration = EXCLUDED.pages_or_duration,
        summary_text = EXCLUDED.summary_text,
        file_url = COALESCE(EXCLUDED.file_url, documents.file_url),
        storage_key = COALESCE(EXCLUDED.storage_key, documents.storage_key),
        page_count = EXCLUDED.page_count,
        char_count = EXCLUDED.char_count,
        status = EXCLUDED.status,
        updated_at = NOW()
      WHERE documents.user_id = ${user.id};
    `;

    if (isNewDoc) {
      await sql`
        UPDATE spaces
        SET count = count + 1, updated_at = NOW()
        WHERE user_id = ${user.id} AND title = ${space};
      `;
    }

    return NextResponse.json({
      ...document,
      id: docId,
      userId: user.id,
      status,
    });
  } catch (error) {
    console.error("Create document error:", error);
    return NextResponse.json({ error: "Failed to persist document" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const authCheck = await requireAuthUser();
    if (authCheck.errorResponse) {
      return authCheck.errorResponse;
    }
    const { user } = authCheck;

    const { searchParams } = new URL(request.url);
    const documentId = searchParams.get("id");

    if (!documentId) {
      return NextResponse.json({ error: "Document ID required" }, { status: 400 });
    }

    // Verify ownership before deleting - match exact ID or user-scoped variant
    const userSuffix = user.id.slice(0, 8);
    let existing = await sql`
      SELECT id, space, storage_key, file_url FROM documents
      WHERE user_id = ${user.id}
        AND (id = ${documentId} OR id = ${`${documentId}-${userSuffix}`})
    `;

    if (existing.length === 0) {
      existing = await sql`
        SELECT id, space, storage_key, file_url FROM documents
        WHERE user_id = ${user.id} AND id LIKE ${`${documentId}%`}
      `;
    }

    if (existing.length === 0) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    for (const item of existing) {
      const targetId = item.id as string;
      const key = (item.storage_key as string | null) || extractStorageKey(item.file_url as string | null, user.id);

      if (key) {
        try {
          await storage.delete(key);
        } catch (storageErr) {
          console.warn(`Storage cleanup warning for ${key}:`, storageErr);
        }
      }

      // Clean up related records (tables cascade via FK, explicit delete handles chats/messages cleanly)
      try {
        await sql`DELETE FROM chats WHERE document_id = ${targetId} AND user_id = ${user.id}`;
      } catch {}

      await sql`
        DELETE FROM documents WHERE id = ${targetId} AND user_id = ${user.id}
      `;

      if (item.space) {
        try {
          await sql`
            UPDATE spaces
            SET count = GREATEST(0, count - 1), updated_at = NOW()
            WHERE user_id = ${user.id} AND title = ${item.space};
          `;
        } catch {}
      }
    }

    return NextResponse.json({ success: true, deletedId: documentId });
  } catch (error) {
    console.error("Delete document error:", error);
    return NextResponse.json({ error: "Failed to delete document" }, { status: 500 });
  }
}

function extractStorageKey(fileUrl: string | null, userId: string): string | null {
  if (!fileUrl) return null;
  const marker = `uploads/${userId}/`;
  const idx = fileUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(fileUrl.slice(idx).split("?")[0]);
}
