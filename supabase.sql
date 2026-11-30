-- 在 Supabase 控制台 → SQL Editor 里整段粘贴并运行一次

create table public.responses (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  survey_id text not null,
  answers jsonb not null
);

alter table public.responses enable row level security;

grant select, insert on public.responses to anon;

-- 任何人都可以提交和读取（结果页需要读取）；不能修改或删除
create policy "anyone can submit" on public.responses
  for insert to anon with check (true);

create policy "anyone can read" on public.responses
  for select to anon using (true);
