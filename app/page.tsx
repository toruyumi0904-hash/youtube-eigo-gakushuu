import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/SiteHeader";
import { RegisterVideoModal } from "@/components/RegisterVideoModal";
import { YoutubeSearchPanel } from "@/components/YoutubeSearchPanel";
import { VideoLibrary } from "@/components/VideoLibrary";
import type { Video } from "@/lib/types";

export default async function HomePage() {
  const supabase = await createClient();
  const { data: videos } = await supabase
    .from("videos")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-8">
        <section className="mb-10">
          <div className="mb-3 flex items-center justify-between">
            <h1 className="text-lg font-semibold">動画を探す</h1>
            <RegisterVideoModal />
          </div>
          <YoutubeSearchPanel />
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold">登録済みの動画</h2>
          <VideoLibrary videos={(videos as Video[] | null) ?? []} />
        </section>
      </main>
    </>
  );
}
