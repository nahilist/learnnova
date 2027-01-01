import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireAuthUser } from "@/lib/auth/session";
import { gradeQuizForUser, saveQuizForUser } from "@/lib/quizzes";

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

    const quizRows = await sql`
      SELECT id, title, difficulty, created_at as "createdAt"
      FROM quizzes
      WHERE user_id = ${user.id} AND document_id = ${documentId}
      ORDER BY created_at DESC
      LIMIT 1
    `;

    if (quizRows.length === 0) {
      return NextResponse.json({ quizId: null, questions: [], lastAttempt: null });
    }

    const quiz = quizRows[0];
    const qRows = await sql`
      SELECT question_index as id, question, options
      FROM quiz_questions
      WHERE quiz_id = ${quiz.id}
      ORDER BY question_index ASC
    `;

    const attempts = await sql`
      SELECT score, total_questions as "totalQuestions", percentage, completed_at as "completedAt"
      FROM quiz_attempts
      WHERE quiz_id = ${quiz.id} AND user_id = ${user.id}
      ORDER BY completed_at DESC
      LIMIT 1
    `;

    return NextResponse.json({
      quizId: quiz.id,
      questions: qRows,
      lastAttempt: attempts[0] || null,
    });
  } catch (error) {
    console.error("Quizzes GET error:", error);
    return NextResponse.json({ error: "Failed to load quiz" }, { status: 500 });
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
    const { action, documentId, quizId, title, difficulty, questions, answers } = body;

    if (action === "save" && Array.isArray(questions) && questions.length > 0) {
      const saved = await saveQuizForUser({
        userId: user.id,
        documentId,
        title,
        difficulty,
        questions,
      });
      return NextResponse.json(saved);
    }

    if (action === "submit" && answers && typeof answers === "object") {
      const graded = await gradeQuizForUser({
        userId: user.id,
        quizId,
        documentId,
        answers,
      });
      if (!graded) {
        return NextResponse.json(
          { error: "No active quiz found to grade. Please generate a new quiz first." },
          { status: 404 }
        );
      }
      return NextResponse.json(graded);
    }

    return NextResponse.json({ error: "Invalid quiz action or payload" }, { status: 400 });
  } catch (error) {
    console.error("Quizzes POST error:", error);
    return NextResponse.json({ error: "Failed to process quiz request" }, { status: 500 });
  }
}
