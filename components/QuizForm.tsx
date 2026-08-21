"use client";

import { useState } from "react";
import Link from "next/link";
import type { PublicQuizQuestion } from "@/lib/types";

interface AttemptResult {
  question_id: string;
  correct: boolean;
  correct_index: number;
  explanation: string | null;
}

interface AttemptResponse {
  score: number;
  total: number;
  results: AttemptResult[];
}

export function QuizForm({
  videoId,
  questions,
}: {
  videoId: string;
  questions: PublicQuizQuestion[];
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AttemptResponse | null>(null);

  const allAnswered = questions.every((q) => answers[q.id] !== undefined);

  async function handleSubmit() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/quiz/${videoId}/attempt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: Object.entries(answers).map(
            ([question_id, selected_index]) => ({
              question_id,
              selected_index,
            }),
          ),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "採点に失敗しました");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "採点に失敗しました");
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    const resultById = new Map(result.results.map((r) => [r.question_id, r]));
    return (
      <div className="space-y-6">
        <p className="text-lg font-semibold">
          結果: {result.score} / {result.total} 問正解
        </p>
        <ol className="space-y-4">
          {questions.map((q, i) => {
            const r = resultById.get(q.id);
            return (
              <li
                key={q.id}
                className="rounded-md border border-neutral-200 p-3"
              >
                <p className="mb-2 text-sm font-medium">
                  {i + 1}. {q.question}
                </p>
                <ul className="mb-2 space-y-1 text-sm">
                  {q.choices.map((c, idx) => (
                    <li
                      key={idx}
                      className={
                        idx === r?.correct_index
                          ? "font-medium text-green-700"
                          : idx === answers[q.id] && !r?.correct
                            ? "text-red-600 line-through"
                            : "text-neutral-600"
                      }
                    >
                      {c}
                    </li>
                  ))}
                </ul>
                {r?.explanation && (
                  <p className="text-xs text-neutral-500">{r.explanation}</p>
                )}
              </li>
            );
          })}
        </ol>
        <Link
          href={`/videos/${videoId}`}
          className="inline-block text-sm text-neutral-600 underline"
        >
          学習ページに戻る
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ol className="space-y-4">
        {questions.map((q, i) => (
          <li key={q.id} className="rounded-md border border-neutral-200 p-3">
            <p className="mb-2 text-sm font-medium">
              {i + 1}. {q.question}
            </p>
            <div className="space-y-1">
              {q.choices.map((c, idx) => (
                <label key={idx} className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name={q.id}
                    checked={answers[q.id] === idx}
                    onChange={() =>
                      setAnswers((prev) => ({ ...prev, [q.id]: idx }))
                    }
                  />
                  {c}
                </label>
              ))}
            </div>
          </li>
        ))}
      </ol>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        onClick={handleSubmit}
        disabled={!allAnswered || loading}
        className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {loading ? "採点中..." : "採点する"}
      </button>
    </div>
  );
}
