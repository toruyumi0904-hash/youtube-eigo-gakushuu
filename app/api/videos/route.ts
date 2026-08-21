import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { registerVideo } from "@/lib/pipeline/registerVideo";

export const maxDuration = 60;

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const url = body?.url;
  if (typeof url !== "string" || url.trim().length === 0) {
    return NextResponse.json({ error: "url is required" }, { status: 400 });
  }

  try {
    const result = await registerVideo(user.id, url.trim());
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "登録に失敗しました" },
      { status: 400 },
    );
  }
}
