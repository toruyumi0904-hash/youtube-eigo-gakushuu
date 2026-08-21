import "server-only";
import { GoogleGenAI } from "@google/genai";

// Pinned model names go stale as Google deprecates them for new API keys;
// the "latest" alias tracks whatever flash-tier model is currently
// recommended without needing a code change each time.
export const GEMINI_MODEL = "gemini-flash-latest";

let client: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  if (!client) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY is not set");
    client = new GoogleGenAI({ apiKey });
  }
  return client;
}

// Keep prompts/latency/cost bounded for very long videos.
export const MAX_TRANSCRIPT_CHARS = 24000;

export function truncateTranscript(transcript: string): string {
  if (transcript.length <= MAX_TRANSCRIPT_CHARS) return transcript;
  return transcript.slice(0, MAX_TRANSCRIPT_CHARS);
}
