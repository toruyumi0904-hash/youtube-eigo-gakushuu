import Link from "next/link";
import Image from "next/image";
import type { Video } from "@/lib/types";

const STATUS_LABEL: Record<Video["status"], string> = {
  pending: "登録中",
  processing: "教材生成中",
  needs_transcript: "字幕の手動入力が必要",
  ready: "準備完了",
  failed: "エラー",
};

const STATUS_STYLE: Record<Video["status"], string> = {
  pending: "bg-neutral-100 text-neutral-600",
  processing: "bg-blue-100 text-blue-700",
  needs_transcript: "bg-amber-100 text-amber-700",
  ready: "bg-green-100 text-green-700",
  failed: "bg-red-100 text-red-700",
};

export function VideoCard({ video }: { video: Video }) {
  return (
    <Link
      href={`/videos/${video.id}`}
      className="block rounded-lg border border-neutral-200 p-3 transition hover:border-neutral-400"
    >
      {video.thumbnail_url && (
        <Image
          src={video.thumbnail_url}
          alt={video.title ?? ""}
          width={320}
          height={180}
          unoptimized
          className="mb-2 w-full rounded-md object-cover"
        />
      )}
      <p className="line-clamp-2 text-sm font-medium">
        {video.title ?? "(タイトル取得中)"}
      </p>
      <p className="mb-2 text-xs text-neutral-500">{video.channel_title}</p>
      <span
        className={`inline-block rounded-full px-2 py-0.5 text-xs ${STATUS_STYLE[video.status]}`}
      >
        {STATUS_LABEL[video.status]}
      </span>
    </Link>
  );
}
