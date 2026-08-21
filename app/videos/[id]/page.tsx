import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/SiteHeader";
import { VocabList } from "@/components/VocabList";
import { TranscriptPasteForm } from "@/components/TranscriptPasteForm";
import type { Video, VideoMaterials } from "@/lib/types";

export default async function VideoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: video } = await supabase
    .from("videos")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!video) notFound();
  const v = video as Video;

  let materials: VideoMaterials | null = null;
  if (v.status === "ready") {
    const { data } = await supabase
      .from("video_materials")
      .select("*")
      .eq("video_id", id)
      .maybeSingle();
    materials = data as VideoMaterials | null;
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-8">
        <a
          href={v.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-neutral-400 hover:underline"
        >
          YouTubeで開く
        </a>
        <h1 className="mb-1 mt-1 text-xl font-semibold">
          {v.title ?? "(タイトル取得中)"}
        </h1>
        <p className="mb-6 text-sm text-neutral-500">{v.channel_title}</p>

        {(v.status === "pending" || v.status === "processing") && (
          <p className="text-sm text-neutral-600">
            教材を準備しています。しばらくしてからページを再読み込みしてください。
          </p>
        )}

        {v.status === "needs_transcript" && (
          <TranscriptPasteForm videoId={v.id} />
        )}

        {v.status === "failed" && (
          <div className="space-y-4">
            <p className="text-sm text-red-600">
              教材の生成に失敗しました
              {v.error_message ? `: ${v.error_message}` : ""}
            </p>
            <TranscriptPasteForm videoId={v.id} />
          </div>
        )}

        {v.status === "ready" && materials && (
          <div className="space-y-8">
            <section>
              <h2 className="mb-2 text-sm font-semibold text-neutral-500">
                要約
              </h2>
              <p className="whitespace-pre-wrap text-sm leading-relaxed">
                {materials.summary_ja}
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-sm font-semibold text-neutral-500">
                日本語訳
              </h2>
              <p className="whitespace-pre-wrap text-sm leading-relaxed">
                {materials.translation_ja}
              </p>
            </section>

            <section>
              <h2 className="mb-2 text-sm font-semibold text-neutral-500">
                重要単語
              </h2>
              <VocabList vocabulary={materials.vocabulary} />
            </section>

            <Link
              href={`/videos/${v.id}/quiz`}
              className="inline-block rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white"
            >
              理解度クイズに進む
            </Link>
          </div>
        )}
      </main>
    </>
  );
}
