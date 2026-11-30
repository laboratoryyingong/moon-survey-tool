-- 第二步：多 session + 前端编辑题目。
-- 在 Supabase 控制台 → SQL Editor 里整段粘贴并运行一次。
-- 运行前先把最后一行的 CHANGE-ME 换成你自己的口令（只在 SQL Editor 里改，不要提交到 GitHub）。

-- 每个 session 的标题和题目；任何人可读，只能通过下面带口令的函数修改
create table public.sessions (
  id text primary key,
  title text not null,
  description text not null default '',
  questions jsonb not null default '[]',
  updated_at timestamptz not null default now()
);

alter table public.sessions enable row level security;
grant select on public.sessions to anon;
create policy "anyone can read sessions" on public.sessions
  for select to anon using (true);

insert into public.sessions (id, title)
select n::text, 'Session ' || n from generate_series(1, 20) as n;

-- 编辑口令；没有任何 policy 和授权，前端读不到
create table public.admin_secret (passcode text not null);
alter table public.admin_secret enable row level security;
revoke all on public.admin_secret from anon, authenticated;

create function public.check_passcode(p text) returns boolean
language sql stable security definer set search_path = '' as $$
  select p <> 'CHANGE-ME' and exists (select 1 from public.admin_secret where passcode = p);
$$;

create function public.save_session(
  p_passcode text, p_id text, p_title text, p_description text, p_questions jsonb
) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.check_passcode(p_passcode) then
    raise exception 'Wrong passcode';
  end if;
  update public.sessions
    set title = p_title, description = p_description, questions = p_questions, updated_at = now()
    where id = p_id;
  if not found then
    raise exception 'Unknown session';
  end if;
end;
$$;

create function public.clear_responses(p_passcode text, p_id text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.check_passcode(p_passcode) then
    raise exception 'Wrong passcode';
  end if;
  delete from public.responses where survey_id = p_id;
end;
$$;

grant execute on function public.check_passcode(text) to anon;
grant execute on function public.save_session(text, text, text, text, jsonb) to anon;
grant execute on function public.clear_responses(text, text) to anon;

-- ↓↓↓ 把 CHANGE-ME 换成你的口令（建议 12 位以上）再运行 ↓↓↓
insert into public.admin_secret values ('CHANGE-ME');
