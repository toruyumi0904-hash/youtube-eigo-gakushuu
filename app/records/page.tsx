import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/SiteHeader";

export default async function RecordsPage() {
  const supabase = await createClient();

  const { data: attempts } = await supabase
    .from("quiz_attempts")
    .select("id, score, total_questions, completed_at, videos(id, title)")
    .order("completed_at", { ascending: false });

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-8">
        <h1 className="mb-6 text-xl font-semibold">学習記録</h1>

        {!attempts || attempts.length === 0 ? (
          <p className="text-sm text-neutral-500">
            まだクイズを受験していません。動画ページからクイズに挑戦してみましょう。
          </p>
        ) : (
          <ul className="space-y-3">
            {attempts.map((a) => {
              const video = Array.isArray(a.videos) ? a.videos[0] : a.videos;
              return (
                <li
                  key={a.id}
                  className="flex items-center justify-between rounded-md border border-neutral-200 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium">
                      {video?.title ?? "(削除された動画)"}
                    </p>
                    <p className="text-xs text-neutral-400">
                      {new Date(a.completed_at).toLocaleString("ja-JP")}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">
                    {a.score} / {a.total_questions}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </>
  );
}
