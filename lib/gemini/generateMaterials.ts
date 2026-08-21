import "server-only";
import { Type } from "@google/genai";
import { z } from "zod";
import { GEMINI_MODEL, getGeminiClient, truncateTranscript } from "./client";
import type { VocabularyItem } from "@/lib/types";

const materialsSchema = z.object({
  summary_ja: z.string(),
  translation_ja: z.string(),
  vocabulary: z.array(
    z.object({
      term: z.string(),
      meaning_ja: z.string(),
      part_of_speech: z.string().optional(),
    }),
  ),
});

export interface GeneratedMaterials {
  summaryJa: string;
  translationJa: string;
  vocabulary: VocabularyItem[];
}

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    summary_ja: {
      type: Type.STRING,
      description: "動画内容の日本語での要約(300字程度)",
    },
    translation_ja: {
      type: Type.STRING,
      description: "字幕全体の自然な日本語訳",
    },
    vocabulary: {
      type: Type.ARRAY,
      description:
        "TOEIC400〜500点レベルの学習者にとって重要な英単語を10〜15個",
      items: {
        type: Type.OBJECT,
        properties: {
          term: { type: Type.STRING },
          meaning_ja: { type: Type.STRING },
          part_of_speech: { type: Type.STRING },
        },
        required: ["term", "meaning_ja"],
      },
    },
  },
  required: ["summary_ja", "translation_ja", "vocabulary"],
};

export async function generateMaterials(
  transcript: string,
): Promise<GeneratedMaterials> {
  const ai = getGeminiClient();
  const text = truncateTranscript(transcript);

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `あなたは初中級レベル(TOEIC400〜500点相当)の英語学習者向けの教材作成者です。以下のYouTube動画の英語字幕を読み、日本語の要約・全文日本語訳・重要英単語リストを作成してください。\n\n---字幕---\n${text}`,
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema,
    },
  });

  const raw = response.text;
  if (!raw) throw new Error("Gemini returned no content for materials");

  const parsed = materialsSchema.parse(JSON.parse(raw));

  return {
    summaryJa: parsed.summary_ja,
    translationJa: parsed.translation_ja,
    vocabulary: parsed.vocabulary,
  };
}
