-- PlannerMed: tabelas e regras de segurança. Cole tudo no SQL Editor do Supabase e clique em Run.

-- 1) Dados do planner (uma linha por conta)
create table if not exists public.planner_data (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb  not null default '{}'::jsonb,
  version    bigint not null default 1,
  updated_at timestamptz not null default now(),
  updated_by text
);

-- 2) Histórico de segurança (versões anteriores, para recuperar se algo der errado)
create table if not exists public.planner_history (
  id       bigint generated always as identity primary key,
  user_id  uuid not null references auth.users(id) on delete cascade,
  version  bigint,
  data     jsonb,
  saved_at timestamptz not null default now()
);

-- 3) Segurança: só a própria conta enxerga e altera as próprias linhas
alter table public.planner_data    enable row level security;
alter table public.planner_history enable row level security;

drop policy if exists "ler os meus dados"        on public.planner_data;
drop policy if exists "criar os meus dados"      on public.planner_data;
drop policy if exists "atualizar os meus dados"  on public.planner_data;
drop policy if exists "apagar os meus dados"     on public.planner_data;
drop policy if exists "ler o meu historico"      on public.planner_history;

create policy "ler os meus dados"       on public.planner_data for select to authenticated using ((select auth.uid()) = user_id);
create policy "criar os meus dados"     on public.planner_data for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "atualizar os meus dados" on public.planner_data for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "apagar os meus dados"    on public.planner_data for delete to authenticated using ((select auth.uid()) = user_id);
create policy "ler o meu historico"     on public.planner_history for select to authenticated using ((select auth.uid()) = user_id);

-- Visitantes sem login não têm nenhum acesso
revoke all on public.planner_data    from anon;
revoke all on public.planner_history from anon;

-- 4) Guarda a versão anterior automaticamente (no máximo 1 por hora, ou sempre que você escolher "usar os dados deste aparelho")
create or replace function public.planner_keep_history() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(new.updated_by,'') like 'override:%'
     or not exists (select 1 from public.planner_history h where h.user_id = old.user_id and h.saved_at > now() - interval '1 hour') then
    insert into public.planner_history(user_id, version, data) values (old.user_id, old.version, old.data);
    delete from public.planner_history
     where user_id = old.user_id
       and id not in (select id from public.planner_history where user_id = old.user_id order by id desc limit 30);
  end if;
  return new;
end $$;

drop trigger if exists planner_history_trg on public.planner_data;
create trigger planner_history_trg before update on public.planner_data
  for each row execute function public.planner_keep_history();
