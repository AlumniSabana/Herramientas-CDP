# Edge Functions (IA): una sola clave de Anthropic (Claude)

Las tres funciones de `supabase/functions/` usan **la misma clave**, `ANTHROPIC_API_KEY`.

| Función | Para qué | Quién la llama |
|---|---|---|
| `observaciones` | Observaciones escritas sobre una ronda de Pitch | Reporte del Pitch (con sesión) |
| `revisar-portafolio` | Segunda opinión del portafolio | «Antes de publicar» |
| `traducir` | Portafolio al inglés (respaldo si el navegador no traduce) | «Resultado» |

Se despliegan **en el mismo proyecto de Supabase** que usa Vercel. La clave solo vive en los secretos de Supabase: nunca va en el front, en `.env` ni en el repositorio.

## 1 · Conseguir la clave
[console.anthropic.com](https://console.anthropic.com) → **API Keys → Create Key** (empieza por `sk-ant-`). Necesita saldo cargado (**Billing**): es una cuenta distinta de la que usas para Claude en el navegador. Recomendado: pon un **límite de gasto mensual** en Billing → Limits.

## 2 · Guardarla como secreto
Supabase → **Edge Functions → Secrets**

| Name | Value |
|---|---|
| `ANTHROPIC_API_KEY` | la clave `sk-ant-…` |
| `ANTHROPIC_MODELO` *(opcional)* | el modelo a usar; por defecto `claude-sonnet-5-5`. Para más barato y rápido: `claude-haiku-5-5`. |

**Borra los secretos viejos** `GEMINI_API_KEY` y `GEMINI_MODELO`: el código ya no los lee.

## 3 · Redesplegar las tres funciones
El código cambió (ahora llaman a la API de Anthropic), así que hay que volver a desplegar **las tres**, aunque ya estuvieran desplegadas.

**Con el panel:** Edge Functions → abre cada función (`observaciones`, `revisar-portafolio`, `traducir`) → reemplaza todo el código por el de su `index.ts` → **Deploy**. Deja **Verify JWT** activado.

**Con la CLI:**
```bash
npx supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
npx supabase functions deploy observaciones
npx supabase functions deploy revisar-portafolio
npx supabase functions deploy traducir
```

## 4 · Comprobar
Con sesión iniciada:
- **Administración → Estudio de Pitch → Diagnóstico de IA → Comprobar**: función desplegada, clave cargada (muestra el modelo). Luego «Probar una observación real» hace una llamada de verdad.
- **Portafolio → Antes de publicar → «Revisar mi portafolio»** devuelve un veredicto.
- **Resultado → traducir** devuelve el texto en inglés.

## Si falla
| Síntoma | Causa habitual |
|---|---|
| «El servicio de inteligencia artificial no está disponible» / error CORS | La función no está desplegada o el nombre no coincide |
| «No tiene configurada la clave» (503) | Falta `ANTHROPIC_API_KEY`, o falta redesplegar |
| «La clave … no es válida» (401/403) | Clave mal copiada o revocada |
| «Saturado» (429/529) | Límite de peticiones o servicio sobrecargado; espera un momento |
| Error con «credit balance» en los logs | Sin saldo en console.anthropic.com → Billing |
| 404 con nombre de modelo en los logs | `ANTHROPIC_MODELO` mal escrito; borra el secreto para volver al modelo por defecto |
| «Llegaste al tope de 20 observaciones» | Tope diario por persona de `observaciones` (`TOPE_DIARIO`, en el código) |

Los logs de cada función están en Edge Functions → la función → **Logs** (busca «Anthropic respondió»).

## Qué se envía y qué no
- **Observaciones:** métricas de la ronda y la transcripción (hasta 20 000 caracteres), el programa y las rondas anteriores. Nunca la grabación ni imágenes.
- **Revisión del portafolio:** el texto de las fichas, solo cuando la persona pulsa el botón.
- **Traducción:** el texto del portafolio.

Activar la IA envía texto de estudiantes identificables a un proveedor fuera de Colombia (transferencia internacional de datos). Antes de difundirla, el oficial de protección de datos de la Universidad debe dar el visto bueno.

## La decisión que no se debe revertir
La revisión del portafolio **señala** qué falta y pregunta lo que la persona tendría que responder; **no redacta** su texto. Está escrito también en la instrucción que recibe el modelo.
