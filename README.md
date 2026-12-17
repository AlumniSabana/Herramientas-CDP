# Herramientas de TalentHub UniSabana

Plataforma web de la Universidad de La Sabana con dos herramientas de empleabilidad para estudiantes y egresados. Un mismo acceso (correo `@unisabana.edu.co`) sirve para ambas.

| Herramienta | Qué hace |
|---|---|
| **Construye tu portafolio** | Guía por las cinco secciones de un portafolio, adaptadas al programa académico. Se guarda en la cuenta, tiene segunda opinión con IA, traducción al inglés y descarga en PDF. |
| **Estudio de Pitch** | Ensayo de pitch en voz alta contra el reloj, con reporte de ritmo, muletillas, estructura, concreción, cierre y presencia visual (cámara opcional). Se puede guardar el intento (máximo 3 por persona) y compartir las rondas con un docente mediante un código de 6 dígitos. |

Además hay un **panel de administración** (rol `admin`) con consolidados de personas, portafolios y pitch, exportables a CSV y PDF.

**En producción:** https://herramientas-cdp.vercel.app

---

## Guía técnica

### Stack

| Capa | Herramienta | Notas |
|---|---|---|
| Build y servidor de desarrollo | **Vite 8** | `npm run dev` |
| Interfaz | **React 19** + **TypeScript 7** (estricto) | Sin librería de componentes: todo en `src/components/ui.tsx` |
| Estilos | **Tailwind CSS 4** (`@tailwindcss/vite`) | Tema en `src/index.css` (tokens `brand-*`, `paper`, `line`). Sin archivos CSS por componente |
| Rutas | **React Router 7** (`react-router-dom`) | Herramientas con carga diferida (`React.lazy`) |
| Tipografía | **Libre Franklin** (texto) y **Playfair Display** cursiva (titulares h1/h2) | Paquetes `@fontsource-variable/*`, sin CDN |
| Datos y autenticación | **Supabase**: Auth, Postgres con RLS, Storage, Edge Functions | Cliente `@supabase/supabase-js` |
| IA | **Anthropic (Claude)** vía Edge Functions | Una sola clave, `ANTHROPIC_API_KEY`; modelo configurable |
| PDF | **jsPDF** | Import dinámico: no pesa en la carga inicial |
| Análisis de cámara | **MediaPipe Tasks Vision** | Se descarga en el navegador solo al usar la cámara (jsDelivr y Google Storage, versión fijada en `features/pitch/camara.ts`) |
| Transcripción | **Web Speech API** del navegador | En Chrome y Edge el audio va al proveedor del navegador; «Practicar sin micrófono» lo evita |
| Despliegue | **Vercel** | `vercel.json` reescribe todas las rutas a `index.html` |

### Requisitos

- Node.js 20.19 o superior (se desarrolló con 22) y npm; es lo que exige Vite 8.
- Un proyecto de Supabase (el plan gratuito sirve para pruebas).

### Puesta en marcha

```sh
npm install
cp .env.example .env     # completa las dos variables (abajo)
npm run dev              # http://localhost:5173
```

Después de crear o cambiar `.env` hay que **reiniciar** `npm run dev`: Vite lo lee solo al arrancar.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga en caliente |
| `npm run typecheck` | Revisa tipos (`tsc --noEmit`) |
| `npm run build` | Revisa tipos y genera `dist/` |
| `npm run preview` | Sirve `dist/` localmente |

No hay suite de pruebas automáticas; la verificación es `typecheck` + `build` y la revisión manual de los flujos.

### Variables de entorno

Solo hay dos, y ambas son **públicas** (terminan dentro del JavaScript que descarga cualquier visitante):

| Variable | Valor |
|---|---|
| `VITE_SUPABASE_URL` | `https://<proyecto>.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | clave `sb_publishable_…` |

`.env` está en `.gitignore`. En Vercel se cargan a mano (Settings → Environment Variables) y un cambio exige **Redeploy**, porque Vite las incrusta al compilar. La `sb_secret_…` de Supabase **no se usa nunca** en este proyecto.

### Estructura del repositorio

```
src/
├── main.tsx · App.tsx            arranque y tabla de rutas
├── index.css                     tema Tailwind (colores, fuentes, sombras)
├── auth/
│   ├── AuthProvider.tsx          sesión, perfil, registro, ingreso, cambio de clave
│   └── guards.tsx                RequireAuth y RequireAdmin
├── components/
│   ├── ui.tsx                    Button, Card, Input, Select, Alert, Badge…
│   └── Layout.tsx                barra superior, menú lateral opcional, pie
├── lib/
│   ├── supabase.ts               cliente + traducción de errores a español
│   ├── catalogo.ts               facultades/programas, versión del acuerdo
│   └── pdfConsolidado.ts         PDF genérico de los consolidados de administración
├── pages/                        Inicio, Cuenta (ingreso/registro), MiCuenta, admin/
└── features/
    ├── pitch/                    Conoce · Aprende · Prepara · Practica · Reporte + AdminPitch
    └── portafolio/               hojas, borrador con autoguardado, revisión IA, PDF + AdminPortafolios
supabase/
├── migrations/                   SQL del esquema (ver abajo)
└── functions/                    Edge Functions (Deno): observaciones, revisar-portafolio, traducir
docs/                             instalación, despliegue y funciones de IA
legacy/                           versión anterior en HTML; solo referencia, se puede borrar
```

### Rutas

| Ruta | Acceso |
|---|---|
| `/` | Pública |
| `/ingresar`, `/registro` | Públicas (redirigen si ya hay sesión) |
| `/pitch`, `/pitch/aprende`, `/prepara`, `/practica`, `/reporte` | Públicas: sin cuenta se practica pero **no se guarda nada** |
| `/portafolio/*`, `/cuenta`, `/revisar` | Requieren sesión (`RequireAuth`) |
| `/admin`, `/admin/portafolios`, `/admin/pitch` | Solo rol `admin` (`RequireAdmin`) |

### Datos (Supabase)

Se corren **en orden**, completas, en el SQL Editor (son idempotentes):

1. `20261110000000_esquema_inicial.sql`: perfiles, rondas, portafolios, revisiones de IA, triggers de registro (dominio institucional y acuerdo), RLS y vistas de administración.
2. `20261201000000_pitch_media.sql`: columnas y bucket privado `pitch-media` para guardar intentos, con tope de 2 por persona impuesto desde la base.
3. `20261210000000_pitch_compartir.sql`: código de 6 dígitos por persona, vínculos docente ↔ estudiante, canje con límite de intentos y tope de 3 grabaciones.

| Tabla | Contenido |
|---|---|
| `perfiles` | Nombre, facultad, programa, rol (`usuario`/`admin`), acuerdo aceptado, último acceso |
| `rondas` | Una por práctica de pitch: cifras, dimensiones, transcripción, observaciones, ruta de la grabación |
| `portafolios` | Una por persona: borrador completo en `contenido` (JSON) y métricas de avance |
| `revisiones_ia` | Las 10 últimas segundas opiniones por persona |

Seguridad:
- **RLS en todas las tablas**: cada persona lee y escribe solo lo suyo. El borrador del portafolio no lo lee ni el administrador.
- El administrador entra por **vistas** (`perfiles_admin`, `rondas_admin`, `portafolios_admin`, `revisiones_admin`) que filtran con `es_admin()` y solo exponen cifras. No les pongas `security_invoker = true`: devolverían cero filas sin dar error.
- El rol **no se puede cambiar desde el cliente** (permiso por columna). El primer administrador se asigna con un `update` en el SQL Editor (ver `docs/supabase-instalacion.md`).
- La sesión vive en `sessionStorage`: se cierra al cerrar la pestaña (equipos compartidos del campus).

### Edge Functions de IA

| Función | Para qué | Secreto |
|---|---|---|
| `observaciones` | Observaciones sobre una ronda de pitch (tope de 20 por persona al día) | `ANTHROPIC_API_KEY` |
| `revisar-portafolio` | Segunda opinión del portafolio | `ANTHROPIC_API_KEY` |
| `traducir` | Portafolio al inglés cuando el navegador no traduce | `ANTHROPIC_API_KEY` |

Opcional: `ANTHROPIC_MODELO` (por defecto `claude-sonnet-5-5`). Las tres exigen sesión (Verify JWT) y se despliegan por separado, cada una con su `index.ts` completo. Detalle y solución de fallos en [`docs/edge-functions.md`](docs/edge-functions.md).

**Regla que no se debe revertir:** la revisión del portafolio *señala* qué falta y pregunta; **no redacta** el texto por la persona.

### Convenciones de código

- Código y textos de interfaz en **español**; nombres de dominio en español (`Borrador`, `Reporte`, `guardarRonda`).
- TypeScript estricto. Los datos de Supabase se tipan en el módulo de cada herramienta (`datos.ts`, `tipos.ts`).
- Acceso a datos con `supabase` de `@/lib/supabase`; el alias `@/` apunta a `src/`.
- Estilos solo con utilidades de Tailwind y los tokens del tema (`brand-*`, `paper`, `line`). Sin CSS aparte ni estilos en línea, salvo valores dinámicos.
- Un `useEffect` debe devolver solo `undefined` o una función de limpieza (nunca el resultado de una llamada).
- Las consultas de supabase-js son perezosas: sin `await` o `.then()` la petición no se envía.
- Las funciones de análisis puras (`analisis.ts`, `visual.ts`, `logica.ts`) no tocan React ni la red, para poder revisarlas aparte.

### Privacidad (requisitos de diseño)

- Sin cuenta no se guarda nada, en ninguna parte.
- El audio y el video del pitch solo salen del navegador si la persona decide **guardar un intento** al terminar (máximo 3; se pueden borrar). Solo ella los ve, salvo quien reciba su código de 6 dígitos: ese vínculo es uno a uno y ella puede retirarlo.
- La cámara se analiza en el navegador y no se toman capturas; lo único que se guarda siempre son cifras agregadas.
- Las observaciones y revisiones con IA se generan **solo cuando la persona las pide**. Enviarlas implica transferencia internacional de datos al proveedor: requiere visto bueno de protección de datos.
- Si cambia el texto del acuerdo del registro, sube `ACUERDO_VERSION` en `src/lib/catalogo.ts` (hoy `1.2`).

### Herramientas de desarrollo

- **Claude Code**: se usó para construir y migrar el proyecto. `.claude/launch.json` define el servidor de desarrollo de la vista previa.
- **Impeccable** (`.claude/skills`, `.claude/agents`): skill de diseño y revisión de interfaz que ejecuta un *hook* al editar archivos de UI. Es opcional; si no la quieres, borra `.claude/settings.local.json`.
- **Supabase CLI** (opcional): `npx supabase functions deploy <nombre>` y `npx supabase secrets set …`. También se puede hacer todo desde el panel web.

---

## Documentación

| Documento | Para qué |
|---|---|
| [`docs/supabase-instalacion.md`](docs/supabase-instalacion.md) | Crear el proyecto de Supabase: claves, migraciones, autenticación, primer administrador |
| [`docs/despliegue.md`](docs/despliegue.md) | Publicar en Vercel paso a paso |
| [`docs/edge-functions.md`](docs/edge-functions.md) | Desplegar y probar las funciones de IA |

## Problemas frecuentes

| Síntoma | Causa habitual |
|---|---|
| «Falta configurar Supabase» | `.env` vacío o no cargado (reiniciar `npm run dev`; en Vercel, variables + Redeploy) |
| «No hay conexión con el servidor» | El proyecto de Supabase gratuito se **pausó** por inactividad: Restore en el panel |
| La IA responde «no disponible» | Funciones sin desplegar, o falta `ANTHROPIC_API_KEY` (ver `docs/edge-functions.md`) |
| «Administración» no aparece | El perfil no tiene `rol = 'admin'`, o hay que cerrar y reabrir sesión |
| Build de Vercel falla por un archivo que existe | Revisa `.gitignore`: no debe ocultar código fuente |
