# Instalación de Supabase

Para un proyecto nuevo (por ejemplo el de pruebas). Son cinco pasos.

## 1. Claves del proyecto

En Supabase → **Project Settings → API** (o **API Keys**) copia:

- **Project URL** → `VITE_SUPABASE_URL`
- **Publishable key** (`sb_publishable_…`) → `VITE_SUPABASE_PUBLISHABLE_KEY`

Ponlas en `.env` (hay una plantilla en `.env.example`).

> **La clave `sb_secret_…` NO se usa en este proyecto.** Se salta todas las políticas de seguridad (RLS); si se pone en una variable `VITE_…` la descarga cualquier visitante de la página. Si ya la compartiste en algún chat o repositorio, regénerala en el panel.

## 2. Migración

SQL Editor → pega **todo** `supabase/migrations/20261110000000_esquema_inicial.sql` → **Run**.
Crea tablas, políticas, triggers de registro y las vistas del administrador. Se puede repetir sin perder datos.

## 2b. Guardar intentos del Pitch (audio / video)

SQL Editor → pega **todo** `supabase/migrations/20261201000000_pitch_media.sql` → **Run**.
Crea el bucket privado `pitch-media` y limita a **2 intentos por persona** (la migración 2c lo sube a 3) desde la base. Plan gratuito: unos 1 GB de almacenamiento en total (revisa los números vigentes en Supabase → Billing); a ~1 MB por intento de audio de 3 min y ~8 MB con video, caben cientos de audios o decenas de videos. Ver el uso en Storage.

## 2c. Compartir el pitch con un docente (código de 6 dígitos)

Después de 2b: SQL Editor → pega **todo** `supabase/migrations/20261210000000_pitch_compartir.sql` → **Run**.
Da a cada persona un código de 6 dígitos, crea los vínculos docente ↔ estudiante (quien canjea un código ve solo a esa persona), limita a 8 códigos errados por hora y sube a **3** el tope de intentos con grabación. Después corre también `supabase/migrations/20261211000000_pitch_media_arreglo.sql`: sin él, guardar un intento falla con «The database schema is invalid or incompatible» (la política de subida se llamaba a sí misma). Cada persona ve su código en Estudio de Pitch → Reporte; quien revisa entra por «Revisar un pitch» (`/revisar`).

## 3. Autenticación

**Authentication → Sign In / Providers → Email**: deja activado **Confirm email**.

**Authentication → Email Templates → Confirm signup**: reemplaza el enlace por el código para que el formulario funcione:

```html
<h2>Tu código</h2>
<p>{{ .Token }}</p>
```

Para pruebas ya hay un límite bajo de correos; para producción configura un SMTP propio (**Auth → SMTP Settings**).

## 4. Primer administrador

Regístrate desde la aplicación con el correo del CDP, confirma el código y, en el SQL Editor:

```sql
update public.perfiles set rol = 'admin'
 where lower(correo) = 'desarrolloprofesional@unisabana.edu.co';
```

Cierra sesión y vuelve a entrar: aparece «Administración» en el menú.

## 5. Edge Functions (opcional)

Las observaciones del pitch, la revisión del portafolio y la traducción usan funciones en `supabase/functions/`. Todas usan `ANTHROPIC_API_KEY`; ver [`edge-functions.md`](edge-functions.md).

## Si algo falla

| Síntoma | Causa habitual |
|---|---|
| «Falta configurar Supabase» en el registro | `.env` vacío o sin reiniciar `npm run dev` |
| «El correo debe terminar en @unisabana.edu.co» | Solo se admiten correos institucionales (trigger `validar_registro`) |
| Llega un enlace en vez de un código | Falta cambiar la plantilla del paso 3 |
| «Administración» no aparece | Falta el `update` del paso 4, o no se cerró y reabrió sesión |
| El consolidado sale vacío | Ninguna persona ha iniciado sesión todavía, o las vistas no se crearon (paso 2) |
