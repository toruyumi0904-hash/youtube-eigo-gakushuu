import type { VocabularyItem } from "@/lib/types";

export function VocabList({ vocabulary }: { vocabulary: VocabularyItem[] }) {
  if (vocabulary.length === 0) {
    return <p className="text-sm text-neutral-500">単語データがありません。</p>;
  }

  return (
    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {vocabulary.map((v, i) => (
        <li
          key={i}
          className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
        >
          <span className="font-medium">{v.term}</span>
          {v.part_of_speech && (
            <span className="ml-1 text-xs text-neutral-400">
              ({v.part_of_speech})
            </span>
          )}
          <span className="ml-2 text-neutral-600">{v.meaning_ja}</span>
        </li>
      ))}
    </ul>
  );
}
