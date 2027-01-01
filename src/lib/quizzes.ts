import crypto from "crypto";
import { sql } from "@/lib/db";

export interface StoredQuizQuestionInput {
  id?: number;
  question: string;
  options: string[];
  correctIndex?: number;
  explanation?: string;
}

export async function saveQuizForUser(params: {
  userId: string;
  documentId?: string;
  title?: string;
  difficulty?: string;
  questions: StoredQuizQuestionInput[];
}) {
  const { userId, documentId, title, difficulty, questions } = params;

  let validDocId: string | null = null;
  if (documentId) {
    const docRows = await sql`
      SELECT id FROM documents WHERE id = ${documentId} AND user_id = ${userId} LIMIT 1
    `;
    if (docRows.length > 0) {
      validDocId = docRows[0].id as string;
    }
  }

  const quizId = `quiz-${crypto.randomUUID()}`;
  await sql`
    INSERT INTO quizzes (id, document_id, user_id, title, difficulty, question_count)
    VALUES (
      ${quizId},
      ${validDocId},
      ${userId},
      ${title || "Practice Exam"},
      ${difficulty || "medium"},
      ${questions.length}
    );
  `;

  const clientQuestions: { id: number; question: string; options: string[] }[] = [];
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const qNum = typeof q.id === "number" ? q.id : i + 1;
    const qRowId = `${quizId}-q-${qNum}`;
    const optionsJson = JSON.stringify(q.options || []);
    const correctIdx = Math.min(
      Math.max(Number(q.correctIndex ?? 0), 0),
      Math.max(0, (q.options?.length || 1) - 1)
    );
    const explanation = q.explanation || "Based on the study material.";

    await sql`
      INSERT INTO quiz_questions (id, quiz_id, question_index, question, options, correct_index, explanation)
      VALUES (${qRowId}, ${quizId}, ${qNum}, ${q.question}, ${optionsJson}::jsonb, ${correctIdx}, ${explanation});
    `;

    clientQuestions.push({
      id: qNum,
      question: q.question,
      options: q.options || [],
    });
  }

  return { quizId, questions: clientQuestions };
}

export async function gradeQuizForUser(params: {
  userId: string;
  quizId?: string;
  documentId?: string;
  answers: Record<string, number>;
}) {
  const { userId, quizId, documentId, answers } = params;

  let resolvedQuizId = quizId;
  if (!resolvedQuizId && documentId) {
    const latest = await sql`
      SELECT id FROM quizzes
      WHERE user_id = ${userId} AND document_id = ${documentId}
      ORDER BY created_at DESC
      LIMIT 1
    `;
    resolvedQuizId = latest[0]?.id as string | undefined;
  }

  if (!resolvedQuizId) {
    return null;
  }

  const ownership = await sql`
    SELECT id FROM quizzes WHERE id = ${resolvedQuizId} AND user_id = ${userId} LIMIT 1
  `;
  if (ownership.length === 0) {
    return null;
  }

  const rows = await sql`
    SELECT question_index, question, options, correct_index, explanation
    FROM quiz_questions
    WHERE quiz_id = ${resolvedQuizId}
    ORDER BY question_index ASC
  `;

  if (rows.length === 0) {
    return null;
  }

  let correctCount = 0;
  const results = rows.map((row) => {
    const qId = Number(row.question_index);
    const options = (row.options as string[]) || [];
    const correctIndex = Number(row.correct_index);
    const rawAns = answers[String(qId)];
    const userAns = typeof rawAns === "number" ? rawAns : undefined;
    const isCorrect = userAns === correctIndex;
    if (isCorrect) correctCount++;

    return {
      id: qId,
      question: row.question as string,
      options,
      userAnswer: userAns,
      correctAnswer: correctIndex,
      isCorrect,
      explanation: row.explanation as string,
    };
  });

  const totalQuestions = rows.length;
  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 1000) / 10 : 0;
  const passed = percentage >= 70;

  await sql`
    INSERT INTO quiz_attempts (id, quiz_id, user_id, submitted_answers, score, total_questions, percentage)
    VALUES (
      ${`att-${crypto.randomUUID()}`},
      ${resolvedQuizId},
      ${userId},
      ${JSON.stringify(answers)}::jsonb,
      ${correctCount},
      ${totalQuestions},
      ${percentage}
    );
  `;

  return {
    quizId: resolvedQuizId,
    score: correctCount,
    totalQuestions,
    percentage,
    passed,
    results,
  };
}
