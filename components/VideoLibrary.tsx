"use client";

import { useMemo, useState } from "react";
import type { Video } from "@/lib/types";
import { VideoGrid } from "./VideoGrid";

export function VideoLibrary({ videos }: { videos: Video[] }) {
  const [filter, setFilter] = useState("");

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return videos;
    return videos.filter(
      (v) =>
        v.title?.toLowerCase().includes(q) ||
        v.channel_title?.toLowerCase().includes(q),
    );
  }, [videos, filter]);

  return (
    <div>
      <input
        type="text"
        placeholder="登録済み動画をタイトルで絞り込み"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="mb-4 w-full max-w-sm rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      <VideoGrid videos={filtered} />
    </div>
  );
}
