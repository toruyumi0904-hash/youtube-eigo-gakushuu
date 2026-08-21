import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { runGenerationPipeline } from "@/lib/pipeline/registerVideo";

export const maxDuration = 60;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const transcript = body?.transcript;
  if (typeof transcript !== "string" || transcript.trim().length < 20) {
    return NextResponse.json(
      { error: "字幕テキストを入力してください" },
      { status: 400 },
    );
  }

  const admin = createAdminClient();
  const { data: video, error: fetchError } = await admin
    .from("videos")
    .select("id, status")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !video) {
    return NextResponse.json(
      { error: "動画が見つかりません" },
      { status: 404 },
    );
  }
  if (!["needs_transcript", "failed"].includes(video.status)) {
    return NextResponse.json(
      { error: "この動画は既に処理済みです" },
      { status: 409 },
    );
  }

  const trimmed = transcript.trim();
  await admin
    .from("videos")
    .update({
      transcript: trimmed,
      transcript_source: "manual",
      status: "processing",
      error_message: null,
    })
    .eq("id", id);

  try {
    await runGenerationPipeline(id, trimmed);
    return NextResponse.json({ id, status: "ready" });
  } catch (err) {
    return NextResponse.json(
      {
        id,
        status: "failed",
        error: err instanceof Error ? err.message : "教材生成に失敗しました",
      },
      { status: 500 },
    );
  }
}
