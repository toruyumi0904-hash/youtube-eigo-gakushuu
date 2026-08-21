import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

interface SubmittedAnswer {
  question_id: string;
  selected_index: number;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ videoId: string }> },
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { videoId } = await params;
  const body = await request.json().catch(() => null);
  const answers: SubmittedAnswer[] = body?.answers;
  if (!Array.isArray(answers) || answers.length === 0) {
    return NextResponse.json({ error: "answers is required" }, { status: 400 });
  }

  const { data: questions, error } = await supabase
    .from("quiz_questions")
    .select("id, correct_index, explanation")
    .eq("video_id", videoId);

  if (error || !questions || questions.length === 0) {
    return NextResponse.json(
      { error: "クイズが見つかりません" },
      { status: 404 },
    );
  }

  const correctByQuestionId = new Map(
    questions.map((q) => [
      q.id,
      { correctIndex: q.correct_index, explanation: q.explanation },
    ]),
  );

  let score = 0;
  const gradedAnswers = answers.map((a) => {
    const correctInfo = correctByQuestionId.get(a.question_id);
    const correct = correctInfo?.correctIndex === a.selected_index;
    if (correct) score += 1;
    return {
      question_id: a.question_id,
      selected_index: a.selected_index,
      correct,
    };
  });

  const { error: insertError } = await supabase.from("quiz_attempts").insert({
    user_id: user.id,
    video_id: videoId,
    score,
    total_questions: questions.length,
    answers: gradedAnswers,
  });

  if (insertError) {
    return NextResponse.json(
      { error: "採点結果の保存に失敗しました" },
      { status: 500 },
    );
  }

  const results = gradedAnswers.map((a) => {
    const correctInfo = correctByQuestionId.get(a.question_id);
    return {
      question_id: a.question_id,
      correct: a.correct,
      correct_index: correctInfo?.correctIndex,
      explanation: correctInfo?.explanation,
    };
  });

  return NextResponse.json({ score, total: questions.length, results });
}
