-- ══════════════════════════════════════════════════════════════
--  ARREGLO: «The database schema is invalid or incompatible» al guardar un intento
--  Se corre DESPUÉS de 20261210…, completo, en Supabase → SQL Editor. Idempotente.
--
--  Causa: la política de subida contaba los archivos con una subconsulta a
--  storage.objects, la misma tabla que protege. Postgres lo rechaza como
--  recursión infinita de políticas (error 42P17) y Storage lo muestra con ese
--  mensaje. El conteo pasa a una función con permisos de su dueño, que no
--  vuelve a evaluar las políticas.
-- ══════════════════════════════════════════════════════════════

create or replace function public.grabaciones_de(p_uid uuid)
returns integer
language sql
security definer
stable
set search_path = public, storage
as $$
  select count(*)::int from storage.objects
   where bucket_id = 'pitch-media' and (storage.foldername(name))[1] = p_uid::text;
$$;
revoke all on function public.grabaciones_de(uuid) from public, anon;
grant execute on function public.grabaciones_de(uuid) to authenticated;

drop policy if exists pitch_media_subir on storage.objects;
create policy pitch_media_subir on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'pitch-media'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.grabaciones_de(auth.uid()) < 3     -- tope de 3 intentos guardados
  );

notify pgrst, 'reload schema';
