import "server-only";
import { YoutubeTranscript } from "youtube-transcript";

// Unofficial: scrapes YouTube's public transcript endpoints. Returns null on
// any failure (no captions, disabled, rate-limited, ...) so the caller can
// fall back to asking the user to paste the transcript manually.
export async function fetchTranscript(
  youtubeVideoId: string,
): Promise<string | null> {
  try {
    const segments = await YoutubeTranscript.fetchTranscript(youtubeVideoId, {
      lang: "en",
    });
    const text = segments
      .map((s) => s.text)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    return text.length > 0 ? text : null;
  } catch {
    return null;
  }
}
