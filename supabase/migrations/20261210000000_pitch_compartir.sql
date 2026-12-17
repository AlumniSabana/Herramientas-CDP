-- ══════════════════════════════════════════════════════════════
--  ESTUDIO DE PITCH · COMPARTIR CON UN DOCENTE POR CÓDIGO
--  Se corre DESPUÉS de 20261110… y 20261201…, completo, en
--  Supabase → SQL Editor. Es idempotente.
--
--  Qué permite
--    · Cada persona tiene un código de 6 dígitos (perfiles.codigo_compartir).
--    · Otra persona con sesión (un docente) escribe ese código y desde ese
--      momento puede ver SOLO las rondas y grabaciones de ESA persona.
--      Nunca las de las demás: el vínculo es uno a uno.
--    · Quien comparte puede renovar su código o retirar el acceso.
--    · El tope de intentos con grabación sube de 2 a 3.
--
--  Seguridad
--    · El código solo se canjea con la función canjear_codigo(): limita a
--      8 códigos errados por hora y persona (son 1.000.000 de códigos).
--    · Los vínculos no se pueden insertar desde el cliente, solo con esa función.
-- ══════════════════════════════════════════════════════════════

-- ── 1 · Código de 6 dígitos por persona ───────────────────────
alter table public.perfiles add column if not exists codigo_compartir text;

create or replace function public.codigo_nuevo()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare c text;
begin
  loop
    c := lpad(floor(random() * 1000000)::int::text, 6, '0');
    exit when not exists (select 1 from public.perfiles where codigo_compartir = c);
  end loop;
  return c;
end;
$$;
revoke all on function public.codigo_nuevo() from public, anon, authenticated;

-- Quien ya existía recibe el suyo (uno por uno, para que no se repitan).
do $$
declare r record;
begin
  for r in select id from public.perfiles where codigo_compartir is null loop
    update public.perfiles set codigo_compartir = public.codigo_nuevo() where id = r.id;
  end loop;
end
$$;

alter table public.perfiles alter column codigo_compartir set default public.codigo_nuevo();
alter table public.perfiles alter column codigo_compartir set not null;
create unique index if not exists perfiles_codigo_idx on public.perfiles (codigo_compartir);

-- ── 2 · Vínculos docente ↔ estudiante ─────────────────────────
create table if not exists public.pitch_revisores (
  estudiante_id uuid not null references auth.users(id) on delete cascade,
  revisor_id    uuid not null references auth.users(id) on delete cascade,
  creado_en     timestamptz not null default now(),
  primary key (estudiante_id, revisor_id),
  check (estudiante_id <> revisor_id)
);
create index if not exists pitch_revisores_revisor_idx on public.pitch_revisores (revisor_id);

alter table public.pitch_revisores enable row level security;
drop policy if exists revisores_ver    on public.pitch_revisores;
drop policy if exists revisores_borrar on public.pitch_revisores;
create policy revisores_ver    on public.pitch_revisores for select to authenticated
  using (revisor_id = auth.uid() or estudiante_id = auth.uid());
create policy revisores_borrar on public.pitch_revisores for delete to authenticated
  using (revisor_id = auth.uid() or estudiante_id = auth.uid());

revoke all on public.pitch_revisores from anon;
grant select, delete on public.pitch_revisores to authenticated;   -- sin insert: solo canjear_codigo()

-- ── 3 · Canjear un código (con tope de intentos errados) ──────
create table if not exists public.codigo_fallos (
  usuario_id uuid not null references auth.users(id) on delete cascade,
  creado_en  timestamptz not null default now()
);
create index if not exists codigo_fallos_idx on public.codigo_fallos (usuario_id, creado_en desc);
alter table public.codigo_fallos enable row level security;   -- sin políticas: solo la función

create or replace function public.canjear_codigo(p_codigo text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare est uuid;
begin
  if auth.uid() is null then
    raise exception 'Inicia sesión para usar un código.';
  end if;
  if (select count(*) from public.codigo_fallos
       where usuario_id = auth.uid() and creado_en > now() - interval '1 hour') >= 8 then
    raise exception 'Demasiados códigos errados. Espera una hora e inténtalo de nuevo.';
  end if;
  select id into est from public.perfiles where codigo_compartir = trim(p_codigo);
  if est is null then
    insert into public.codigo_fallos (usuario_id) values (auth.uid());
    raise exception 'Ese código no existe. Revísalo con la persona que te lo dio.';
  end if;
  if est = auth.uid() then
    raise exception 'Ese es tu propio código.';
  end if;
  insert into public.pitch_revisores (estudiante_id, revisor_id) values (est, auth.uid())
    on conflict do nothing;
  return est;
end;
$$;
revoke all on function public.canjear_codigo(text) from public, anon;
grant execute on function public.canjear_codigo(text) to authenticated;

-- ── 4 · Renovar mi código (los vínculos ya hechos se mantienen) ──
create or replace function public.renovar_codigo()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare c text := public.codigo_nuevo();
begin
  update public.perfiles set codigo_compartir = c where id = auth.uid();
  return c;
end;
$$;
revoke all on function public.renovar_codigo() from public, anon;
grant execute on function public.renovar_codigo() to authenticated;

-- ── 5 · Qué puede leer quien revisa ───────────────────────────
-- Rondas y perfil, SOLO de las personas con las que tiene vínculo.
drop policy if exists rondas_ver on public.rondas;
create policy rondas_ver on public.rondas for select to authenticated
  using (
    usuario_id = auth.uid()
    or exists (select 1 from public.pitch_revisores v where v.estudiante_id = rondas.usuario_id and v.revisor_id = auth.uid())
  );

drop policy if exists perfiles_ver on public.perfiles;
create policy perfiles_ver on public.perfiles for select to authenticated
  using (
    id = auth.uid()
    or exists (select 1 from public.pitch_revisores v where v.estudiante_id = perfiles.id and v.revisor_id = auth.uid())
  );

-- ── 6 · Grabaciones: ver (dueño o revisor vinculado) y tope de 3 ──
drop policy if exists pitch_media_ver   on storage.objects;
drop policy if exists pitch_media_subir on storage.objects;

create policy pitch_media_ver on storage.objects
  for select to authenticated
  using (
    bucket_id = 'pitch-media'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or exists (
        select 1 from public.pitch_revisores v
         where v.estudiante_id::text = (storage.foldername(name))[1] and v.revisor_id = auth.uid()
      )
    )
  );

create policy pitch_media_subir on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'pitch-media'
    and (storage.foldername(name))[1] = auth.uid()::text
    and (
      select count(*) from storage.objects o
       where o.bucket_id = 'pitch-media'
         and (storage.foldername(o.name))[1] = auth.uid()::text
    ) < 3
  );

notify pgrst, 'reload schema';
