-- ══════════════════════════════════════════════════════════════
--  ESTUDIO DE PITCH · GUARDAR EL INTENTO (audio o video), OPCIONAL
--  Se corre DESPUÉS de 20261110000000_esquema_inicial.sql, completo,
--  en Supabase → SQL Editor. Es idempotente.
--
--  Qué permite
--    · Que cada persona decida guardar su grabación al terminar un
--      pitch: audio (práctica con micrófono) o audio + video (con cámara).
--    · MÁXIMO 2 intentos guardados por persona. Lo exige la base, no solo
--      la pantalla: para guardar un tercero hay que borrar antes el más
--      antiguo (la pantalla lo hace sola y avisa antes).
--    · Solo su dueño puede oírlo o verlo. Ni el administrador: las
--      políticas de storage no le dan acceso, y es deliberado.
--
--  Costos del plan gratuito (verifica los números vigentes en
--  Supabase → Settings → Billing): ~1 GB de almacenamiento en total,
--  archivos de hasta 50 MB y un tope mensual de transferencia. La
--  aplicación graba a baja tasa de bits para que un intento de 3 min
--  pese ~1 MB en audio y ~8 MB en video.
-- ══════════════════════════════════════════════════════════════

-- ── 1 · Qué intento tiene grabación ───────────────────────────
alter table public.rondas add column if not exists media_path  text;
alter table public.rondas add column if not exists media_tipo  text;
alter table public.rondas add column if not exists media_bytes integer;

alter table public.rondas drop constraint if exists rondas_media_tipo_chk;
alter table public.rondas add constraint rondas_media_tipo_chk
  check (media_tipo is null or media_tipo in ('audio', 'video'));

-- ── 2 · El bucket (privado) ───────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pitch-media', 'pitch-media', false,
  52428800,   -- 50 MB: el máximo del plan gratuito
  array['audio/webm', 'video/webm', 'audio/mp4', 'video/mp4', 'audio/ogg']
)
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ── 3 · Políticas: cada quien, solo su carpeta «{uid}/…» ──────
drop policy if exists pitch_media_ver    on storage.objects;
drop policy if exists pitch_media_subir  on storage.objects;
drop policy if exists pitch_media_borrar on storage.objects;

create policy pitch_media_ver on storage.objects
  for select to authenticated
  using (bucket_id = 'pitch-media' and (storage.foldername(name))[1] = auth.uid()::text);

-- Subir: solo a su carpeta y solo si tiene menos de 2 archivos guardados.
create policy pitch_media_subir on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'pitch-media'
    and (storage.foldername(name))[1] = auth.uid()::text
    and (
      select count(*) from storage.objects o
       where o.bucket_id = 'pitch-media'
         and (storage.foldername(o.name))[1] = auth.uid()::text
    ) < 2
  );

create policy pitch_media_borrar on storage.objects
  for delete to authenticated
  using (bucket_id = 'pitch-media' and (storage.foldername(name))[1] = auth.uid()::text);

notify pgrst, 'reload schema';
