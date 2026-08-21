import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { getVideoMetadata } from "@/lib/youtube/client";
import { fetchTranscript } from "@/lib/youtube/transcript";
import { generateMaterials } from "@/lib/gemini/generateMaterials";
import { generateQuiz } from "@/lib/gemini/generateQuiz";
import { GEMINI_MODEL } from "@/lib/gemini/client";
import { extractVideoId } from "@/lib/youtube/utils";
import type { Video } from "@/lib/types";

export interface RegisterVideoResult {
  id: string;
  status: Video["status"];
  error?: string;
}

// Runs Gemini generation for a video that already has a transcript, and
// persists the result. Shared by the initial auto-transcript path and the
// manual-transcript fallback path.
export async function runGenerationPipeline(
  videoId: string,
  transcript: string,
): Promise<void> {
  const admin = createAdminClient();

  try {
    const [materials, quiz] = await Promise.all([
      generateMaterials(transcript),
      generateQuiz(transcript),
    ]);

    const { error: materialsError } = await admin
      .from("video_materials")
      .upsert({
        video_id: videoId,
        summary_ja: materials.summaryJa,
        translation_ja: materials.translationJa,
        vocabulary: materials.vocabulary,
        model: GEMINI_MODEL,
        generated_at: new Date().toISOString(),
      });
    if (materialsError) throw materialsError;

    const { error: quizError } = await admin.from("quiz_questions").insert(
      quiz.map((q, index) => ({
        video_id: videoId,
        order_index: index,
        question: q.question,
        choices: q.choices,
        correct_index: q.correctIndex,
        explanation: q.explanation,
      })),
    );
    if (quizError) throw quizError;

    await admin.from("videos").update({ status: "ready" }).eq("id", videoId);
  } catch (err) {
    await admin
      .from("videos")
      .update({
        status: "failed",
        error_message:
          err instanceof Error ? err.message : "教材生成に失敗しました",
      })
      .eq("id", videoId);
    throw err;
  }
}

export async function registerVideo(
  userId: string,
  url: string,
): Promise<RegisterVideoResult> {
  const youtubeVideoId = extractVideoId(url);
  if (!youtubeVideoId) {
    throw new Error("有効なYouTubeのURLではありません");
  }

  const admin = createAdminClient();

  const { data: existing } = await admin
    .from("videos")
    .select("id, status")
    .eq("youtube_video_id", youtubeVideoId)
    .maybeSingle();

  if (existing) {
    return { id: existing.id, status: existing.status };
  }

  const { data: inserted, error: insertError } = await admin
    .from("videos")
    .insert({
      youtube_video_id: youtubeVideoId,
      url,
      status: "pending",
      registered_by: userId,
    })
    .select("id")
    .single();

  if (insertError || !inserted) {
    throw insertError ?? new Error("動画の登録に失敗しました");
  }

  const videoId = inserted.id as string;

  let metadata;
  try {
    metadata = await getVideoMetadata(youtubeVideoId);
  } catch (err) {
    await admin
      .from("videos")
      .update({
        status: "failed",
        error_message:
          err instanceof Error ? err.message : "動画情報の取得に失敗しました",
      })
      .eq("id", videoId);
    return { id: videoId, status: "failed" };
  }

  if (!metadata) {
    await admin
      .from("videos")
      .update({
        status: "failed",
        error_message: "動画が見つかりませんでした",
      })
      .eq("id", videoId);
    return { id: videoId, status: "failed" };
  }

  await admin
    .from("videos")
    .update({
      title: metadata.title,
      channel_title: metadata.channelTitle,
      thumbnail_url: metadata.thumbnailUrl,
      duration_seconds: metadata.durationSeconds,
      status: "processing",
    })
    .eq("id", videoId);

  const transcript = await fetchTranscript(youtubeVideoId);

  if (!transcript) {
    await admin
      .from("videos")
      .update({ status: "needs_transcript" })
      .eq("id", videoId);
    return { id: videoId, status: "needs_transcript" };
  }

  await admin
    .from("videos")
    .update({ transcript, transcript_source: "auto" })
    .eq("id", videoId);

  try {
    await runGenerationPipeline(videoId, transcript);
    return { id: videoId, status: "ready" };
  } catch (err) {
    return {
      id: videoId,
      status: "failed",
      error: err instanceof Error ? err.message : "教材生成に失敗しました",
    };
  }
}
