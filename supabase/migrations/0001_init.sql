-- Initial schema for YouTube English learning app (MVP)
create extension if not exists "pgcrypto";

create table public.videos (
  id uuid primary key default gen_random_uuid(),
  youtube_video_id text not null unique,
  url text not null,
  title text,
  channel_title text,
  thumbnail_url text,
  duration_seconds integer,
  status text not null default 'pending'
    check (status in ('pending','processing','needs_transcript','ready','failed')),
  transcript text,
  transcript_source text check (transcript_source in ('auto','manual')),
  error_message text,
  registered_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index videos_status_idx on public.videos (status);
create index videos_created_at_idx on public.videos (created_at desc);

create table public.video_materials (
  video_id uuid primary key references public.videos(id) on delete cascade,
  summary_ja text,
  translation_ja text,
  vocabulary jsonb not null default '[]'::jsonb, -- [{term, meaning_ja, part_of_speech?}]
  model text,
  generated_at timestamptz not null default now()
);

create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.videos(id) on delete cascade,
  order_index integer not null default 0,
  question text not null,
  choices jsonb not null, -- ["choice A", "choice B", "choice C", "choice D"]
  correct_index integer not null,
  explanation text,
  created_at timestamptz not null default now()
);
create index quiz_questions_video_id_idx on public.quiz_questions (video_id, order_index);

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  video_id uuid not null references public.videos(id) on delete cascade,
  score integer not null,
  total_questions integer not null,
  answers jsonb not null default '[]'::jsonb, -- [{question_id, selected_index, correct}]
  completed_at timestamptz not null default now()
);
create index quiz_attempts_user_id_idx on public.quiz_attempts (user_id, completed_at desc);
create index quiz_attempts_video_id_idx on public.quiz_attempts (video_id);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql
set search_path = public;

create trigger videos_set_updated_at
before update on public.videos
for each row execute function public.set_updated_at();
