export type VideoStatus =
  "pending" | "processing" | "needs_transcript" | "ready" | "failed";

export type TranscriptSource = "auto" | "manual";

export interface Video {
  id: string;
  youtube_video_id: string;
  url: string;
  title: string | null;
  channel_title: string | null;
  thumbnail_url: string | null;
  duration_seconds: number | null;
  status: VideoStatus;
  transcript: string | null;
  transcript_source: TranscriptSource | null;
  error_message: string | null;
  registered_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface VocabularyItem {
  term: string;
  meaning_ja: string;
  part_of_speech?: string;
}

export interface VideoMaterials {
  video_id: string;
  summary_ja: string | null;
  translation_ja: string | null;
  vocabulary: VocabularyItem[];
  model: string | null;
  generated_at: string;
}

export interface QuizQuestion {
  id: string;
  video_id: string;
  order_index: number;
  question: string;
  choices: string[];
  correct_index: number;
  explanation: string | null;
  created_at: string;
}

export type PublicQuizQuestion = Omit<
  QuizQuestion,
  "correct_index" | "explanation"
>;

export interface QuizAttemptAnswer {
  question_id: string;
  selected_index: number;
  correct: boolean;
}

export interface QuizAttempt {
  id: string;
  user_id: string;
  video_id: string;
  score: number;
  total_questions: number;
  answers: QuizAttemptAnswer[];
  completed_at: string;
}
