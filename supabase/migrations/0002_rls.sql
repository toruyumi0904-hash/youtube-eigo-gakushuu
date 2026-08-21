-- Row Level Security policies
alter table public.videos enable row level security;
alter table public.video_materials enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_attempts enable row level security;

-- Shared data: readable by any logged-in user. No insert/update policy is
-- defined, so only the service_role key (server-side pipeline) can write.
create policy "videos_select_authenticated"
  on public.videos for select to authenticated using (true);

create policy "video_materials_select_authenticated"
  on public.video_materials for select to authenticated using (true);

create policy "quiz_questions_select_authenticated"
  on public.quiz_questions for select to authenticated using (true);

-- Quiz attempts are private per user.
create policy "quiz_attempts_select_own"
  on public.quiz_attempts for select to authenticated
  using (auth.uid() = user_id);

create policy "quiz_attempts_insert_own"
  on public.quiz_attempts for insert to authenticated
  with check (auth.uid() = user_id);
