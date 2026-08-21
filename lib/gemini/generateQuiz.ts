import "server-only";
import { Type } from "@google/genai";
import { z } from "zod";
import { GEMINI_MODEL, getGeminiClient, truncateTranscript } from "./client";

const quizSchema = z.object({
  questions: z
    .array(
      z.object({
        question: z.string(),
        choices: z.array(z.string()).length(4),
        correct_index: z.number().int().min(0).max(3),
        explanation: z.string().optional(),
      }),
    )
    .min(3),
});

export interface GeneratedQuizQuestion {
  question: string;
  choices: string[];
  correctIndex: number;
  explanation: string | null;
}

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      description: "動画内容の理解度を確認する4択クイズを5問",
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          choices: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          correct_index: {
            type: Type.INTEGER,
            description: "正解の選択肢のインデックス(0始まり)",
          },
          explanation: { type: Type.STRING },
        },
        required: ["question", "choices", "correct_index"],
      },
    },
  },
  required: ["questions"],
};

export async function generateQuiz(
  transcript: string,
): Promise<GeneratedQuizQuestion[]> {
  const ai = getGeminiClient();
  const text = truncateTranscript(transcript);

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `以下のYouTube動画の英語字幕を読み、内容理解度を確認する4択クイズを5問作成してください。各問題には4つの選択肢と正解のインデックス(0始まり)、簡単な解説を含めてください。初中級レベル(TOEIC400〜500点相当)の学習者向けです。\n\n---字幕---\n${text}`,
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
  if (!raw) throw new Error("Gemini returned no content for quiz");

  const parsed = quizSchema.parse(JSON.parse(raw));

  return parsed.questions.map((q) => ({
    question: q.question,
    choices: q.choices,
    correctIndex: q.correct_index,
    explanation: q.explanation ?? null,
  }));
}
