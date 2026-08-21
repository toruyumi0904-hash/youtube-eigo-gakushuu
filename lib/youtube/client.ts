import "server-only";
import { parseISO8601Duration } from "./utils";

const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3";

export interface YoutubeSearchResult {
  youtubeVideoId: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
}

export interface YoutubeVideoMetadata {
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
  durationSeconds: number;
}

function apiKey(): string {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new Error("YOUTUBE_API_KEY is not set");
  return key;
}

export async function searchVideos(
  query: string,
  maxResults = 10,
): Promise<YoutubeSearchResult[]> {
  const url = new URL(`${YOUTUBE_API_BASE}/search`);
  url.searchParams.set("part", "snippet");
  url.searchParams.set("type", "video");
  url.searchParams.set("q", query);
  url.searchParams.set("maxResults", String(maxResults));
  url.searchParams.set("key", apiKey());

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`YouTube search failed: ${res.status}`);
  }
  const data = (await res.json()) as {
    items?: Array<{
      id: { videoId: string };
      snippet: {
        title: string;
        channelTitle: string;
        thumbnails?: {
          medium?: { url: string };
          default?: { url: string };
        };
      };
    }>;
  };

  return (data.items ?? []).map((item) => ({
    youtubeVideoId: item.id.videoId,
    title: item.snippet.title,
    channelTitle: item.snippet.channelTitle,
    thumbnailUrl:
      item.snippet.thumbnails?.medium?.url ??
      item.snippet.thumbnails?.default?.url ??
      "",
  }));
}

export async function getVideoMetadata(
  youtubeVideoId: string,
): Promise<YoutubeVideoMetadata | null> {
  const url = new URL(`${YOUTUBE_API_BASE}/videos`);
  url.searchParams.set("part", "snippet,contentDetails");
  url.searchParams.set("id", youtubeVideoId);
  url.searchParams.set("key", apiKey());

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`YouTube videos.list failed: ${res.status}`);
  }
  const data = (await res.json()) as {
    items?: Array<{
      snippet: {
        title: string;
        channelTitle: string;
        thumbnails?: {
          medium?: { url: string };
          default?: { url: string };
        };
      };
      contentDetails: { duration: string };
    }>;
  };
  const item = data.items?.[0];
  if (!item) return null;

  return {
    title: item.snippet.title,
    channelTitle: item.snippet.channelTitle,
    thumbnailUrl:
      item.snippet.thumbnails?.medium?.url ??
      item.snippet.thumbnails?.default?.url ??
      "",
    durationSeconds: parseISO8601Duration(item.contentDetails.duration),
  };
}
