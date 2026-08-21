"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function TranscriptPasteForm({ videoId }: { videoId: string }) {
  const router = useRouter();
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/videos/${videoId}/transcript`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "処理に失敗しました");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "処理に失敗しました");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <p className="text-sm text-neutral-600">
        この動画の字幕を自動取得できませんでした。YouTubeの字幕表示や文字起こしサイトからテキストをコピーして貼り付けてください。
      </p>
      <textarea
        required
        minLength={20}
        rows={8}
        placeholder="英語の字幕テキストを貼り付け"
        value={transcript}
        onChange={(e) => setTranscript(e.target.value)}
        className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      {loading && (
        <p className="text-sm text-neutral-500">
          教材を生成しています...最大1分ほどかかる場合があります
        </p>
      )}
      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {loading ? "生成中..." : "この字幕で教材を生成"}
      </button>
    </form>
  );
}
