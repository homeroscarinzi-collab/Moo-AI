-- Serviço de dados do MOO.AI (Supabase). Rode uma vez no SQL Editor do projeto.
-- Guarda uma única linha com os dados que o painel de operação muda (avisos, filas, agenda,
-- estações, palcos e links) e o histórico de cada publicação.
-- Nenhum dado de participante fica aqui. Só os e-mails de quem opera o painel, na tabela operadores.

-- 1. Dados do festival: uma linha só (id = 1).
create table if not exists public.festival_dados (
  id smallint primary key default 1 check (id = 1),
  dados jsonb,
  atualizado_em timestamptz,
  atualizado_por text
);
insert into public.festival_dados (id) values (1) on conflict (id) do nothing;

-- 2. Quem pode publicar pelo painel (e-mails dos logins criados em Authentication > Users).
create table if not exists public.operadores (
  email text primary key check (email = lower(email))
);

-- 3. Histórico: cada publicação guarda a versão anterior, para conferir ou voltar atrás.
create table if not exists public.festival_historico (
  id bigint generated always as identity primary key,
  guardado_em timestamptz not null default now(),
  dados jsonb,
  atualizado_em timestamptz,
  atualizado_por text
);

-- 4. Regras de acesso.
alter table public.festival_dados enable row level security;
alter table public.operadores enable row level security;
alter table public.festival_historico enable row level security;

create or replace function public.sou_operador() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.operadores where email = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
revoke all on function public.sou_operador() from public;
grant execute on function public.sou_operador() to authenticated;

-- Qualquer pessoa com o app lê a linha de dados (é o que o app mostra a todos).
drop policy if exists "todos leem" on public.festival_dados;
create policy "todos leem" on public.festival_dados for select to anon, authenticated using (true);

-- Só operadores mudam, e o tamanho fica limitado.
drop policy if exists "operadores publicam" on public.festival_dados;
create policy "operadores publicam" on public.festival_dados for update to authenticated
  using (public.sou_operador())
  with check (public.sou_operador() and pg_column_size(dados) < 200000);

-- Operadores leem o histórico; ninguém mexe nele pelo app.
drop policy if exists "operadores leem historico" on public.festival_historico;
create policy "operadores leem historico" on public.festival_historico for select to authenticated
  using (public.sou_operador());

grant select on public.festival_dados to anon, authenticated;
grant update (dados, atualizado_em, atualizado_por) on public.festival_dados to authenticated;
grant select on public.festival_historico to authenticated;
revoke all on public.operadores from anon, authenticated;

-- 5. Antes de cada publicação: guarda a versão anterior e anota quem publicou.
create or replace function public.guardar_historico() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.festival_historico (dados, atualizado_em, atualizado_por)
    values (old.dados, old.atualizado_em, old.atualizado_por);
  new.atualizado_por := auth.jwt() ->> 'email';
  return new;
end;
$$;
drop trigger if exists antes_de_publicar on public.festival_dados;
create trigger antes_de_publicar before update on public.festival_dados
  for each row execute function public.guardar_historico();

-- 6. Inclua os operadores (troque pelo e-mail real, em minúsculas):
-- insert into public.operadores (email) values ('operador@exemplo.com');
