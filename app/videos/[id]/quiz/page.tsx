import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/SiteHeader";
import { QuizForm } from "@/components/QuizForm";
import type { QuizQuestion } from "@/lib/types";

export default async function QuizPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: video } = await supabase
    .from("videos")
    .select("id, title, status")
    .eq("id", id)
    .maybeSingle();

  if (!video || video.status !== "ready") notFound();

  const { data: questions } = await supabase
    .from("quiz_questions")
    .select("id, video_id, order_index, question, choices, created_at")
    .eq("video_id", id)
    .order("order_index", { ascending: true });

  const publicQuestions = ((questions ?? []) as Partial<QuizQuestion>[]).map(
    (q) => ({
      id: q.id!,
      video_id: q.video_id!,
      order_index: q.order_index!,
      question: q.question!,
      choices: q.choices as unknown as string[],
      created_at: q.created_at!,
    }),
  );

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-8">
        <h1 className="mb-6 text-xl font-semibold">
          理解度クイズ: {video.title}
        </h1>
        <QuizForm videoId={id} questions={publicQuestions} />
      </main>
    </>
  );
}
