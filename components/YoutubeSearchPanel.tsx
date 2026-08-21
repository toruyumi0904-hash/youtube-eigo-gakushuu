"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import type { YoutubeSearchResult } from "@/lib/youtube/client";

export function YoutubeSearchPanel() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<YoutubeSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [registeringId, setRegisteringId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/videos/search?q=${encodeURIComponent(query.trim())}`,
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "検索に失敗しました");
      setResults(data.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "検索に失敗しました");
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(result: YoutubeSearchResult) {
    setRegisteringId(result.youtubeVideoId);
    setError(null);
    try {
      const res = await fetch("/api/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: `https://www.youtube.com/watch?v=${result.youtubeVideoId}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "登録に失敗しました");
      router.push(`/videos/${data.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "登録に失敗しました");
      setRegisteringId(null);
    }
  }

  return (
    <div>
      <form onSubmit={handleSearch} className="mb-4 flex gap-2">
        <input
          type="text"
          placeholder="キーワードでYouTube動画を検索(例: daily conversation)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium disabled:opacity-50"
        >
          {loading ? "検索中..." : "検索"}
        </button>
      </form>

      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

      {results.length > 0 && (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((r) => (
            <li
              key={r.youtubeVideoId}
              className="rounded-lg border border-neutral-200 p-3"
            >
              {r.thumbnailUrl && (
                <Image
                  src={r.thumbnailUrl}
                  alt={r.title}
                  width={320}
                  height={180}
                  unoptimized
                  className="mb-2 w-full rounded-md object-cover"
                />
              )}
              <p className="line-clamp-2 text-sm font-medium">{r.title}</p>
              <p className="mb-2 text-xs text-neutral-500">{r.channelTitle}</p>
              <button
                onClick={() => handleRegister(r)}
                disabled={registeringId === r.youtubeVideoId}
                className="w-full rounded-md bg-neutral-900 py-1.5 text-xs font-medium text-white disabled:opacity-50"
              >
                {registeringId === r.youtubeVideoId
                  ? "登録中..."
                  : "この動画を登録"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
