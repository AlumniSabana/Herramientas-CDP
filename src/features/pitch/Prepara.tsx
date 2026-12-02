import { Link } from "react-router-dom";
import { botonClase, Card, cx, Eyebrow } from "@/components/ui";
import { Encabezado } from "./Aprende";
import { mmss, seccionesConTiempo } from "./analisis";
import { CRITERIOS, DURACIONES, NOTAS_DUR, TIPOS, type TipoId } from "./contenido";
import { usePitch } from "./PitchContext";

const OPCION = (activa: boolean) =>
  cx(
    "rounded-xl border p-4 text-left transition-colors",
    activa ? "border-brand-900 bg-brand-900 text-white shadow-card" : "border-line bg-white hover:border-brand-400 hover:bg-brand-50",
  );

const FUENTES = [
  "Sabaj, O., Cabezas, P., Varas, G., González-Vergara, C., & Pina-Stranger, Á. (2020). Empirical literature on the business pitch: Classes, critiques and future trends. Journal of Technology Management & Innovation, 15(1), 55–63.",
  "Servicio Nacional de Aprendizaje (SENA). (2018). Metodología para un pitch efectivo. Dirección de Empleo y Trabajo.",
  "Vitanova, I. (2023). Emprendedores, ¿cómo lograr un buen pitch frente a sus futuros inversionistas? The Conversation.",
  "Centro de Español, Universidad de los Andes. ¿Cómo preparar un pitch? LEO — Lectura, Escritura y Oralidad.",
  "Sanchez-Ruiz, P., Wood, M. S., & Long-Ruboyianes, A. (2021). Persuasive or polarizing? The influence of entrepreneurs' use of ingratiation rhetoric on investor funding decisions. Journal of Business Venturing, 36(4).",
];

export default function Prepara() {
  const { tipo, elegirTipo, duracion, setDuracion, notas, setNotas } = usePitch();
  const t = TIPOS[tipo];
  const secciones = seccionesConTiempo(tipo, duracion);

  return (
    <div className="space-y-8">
      <div className="max-w-3xl">
        <Eyebrow className="mb-2">Configuración</Eyebrow>
        <h2 className="text-3xl">Arma tu guion antes de hablar</h2>
        <p className="mt-3 text-slate-600">Elige el escenario y la duración. El guion se recalcula: cada sección recibe el tiempo que le corresponde en ese formato, con las preguntas que debe responder.</p>
      </div>

      <Card>
        <Eyebrow>Paso 1 — Escenario</Eyebrow>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(Object.entries(TIPOS) as [TipoId, (typeof TIPOS)[TipoId]][]).map(([k, x]) => (
            <button key={k} aria-pressed={k === tipo} onClick={() => elegirTipo(k)} className={OPCION(k === tipo)}>
              <span className="block font-semibold">{x.corto}</span>
              <span className={cx("mt-1 block text-xs", k === tipo ? "text-brand-200" : "text-slate-500")}>{x.audiencia}</span>
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <Eyebrow>Paso 2 — Duración</Eyebrow>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DURACIONES.map((d) => (
            <button key={d.seg} aria-pressed={d.seg === duracion} onClick={() => setDuracion(d.seg)} className={OPCION(d.seg === duracion)}>
              <span className="block text-xl font-semibold">{d.nombre}</span>
              <span className={cx("mt-1 block text-xs", d.seg === duracion ? "text-brand-200" : "text-slate-500")}>{d.desc}</span>
            </button>
          ))}
        </div>
        <p className="mt-5 text-sm text-slate-600">{NOTAS_DUR[duracion]}</p>
      </Card>

      <Card>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Eyebrow>Paso 3 — Tu guion</Eyebrow>
            <h3 className="mt-2 text-xl">{t.nombre} · {mmss(duracion)}</h3>
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{t.secciones.length} secciones</span>
        </div>

        <ol className="mt-6 divide-y divide-slate-100">
          {secciones.map((s) => (
            <li key={s.id} className="grid gap-3 py-5 sm:grid-cols-[4rem_1fr_4rem] sm:gap-6">
              <span className="text-lg font-semibold tabular-nums text-brand-600">{mmss(s.desde)}</span>
              <div>
                <h4 className="text-base">{s.n}</h4>
                <p className="mt-1 text-sm text-slate-600">{s.objetivo}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {s.pistas.map((p) => (
                    <span key={p} className="rounded-full bg-brand-50 px-3 py-1 text-xs text-brand-800">{p}</span>
                  ))}
                </div>
              </div>
              <span className="text-sm tabular-nums text-slate-500 sm:text-right">{s.dur}s</span>
            </li>
          ))}
        </ol>

        <div className="mt-8 border-t border-slate-100 pt-8">
          <label htmlFor="notas" className="text-xs font-bold uppercase tracking-[0.14em] text-brand-600">Notas de apoyo (opcional)</label>
          <p className="mb-3 mt-1 text-sm text-slate-600">Escribe tus frases ancla o los datos que no quieres olvidar. En la etapa Practica podrás traerlas con un botón, si las quieres a la vista. Se quedan en esta pestaña y no se guardan.</p>
          <textarea
            id="notas"
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            rows={4}
            placeholder="Ej.: cifra clave 31 horas · nombre del cliente piloto · pedir reunión con operaciones"
            className="block w-full resize-y rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-sm shadow-sm placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/25"
          />
        </div>
      </Card>

      <section>
        <Encabezado eyebrow="Evaluación" titulo="Con qué criterios se juzga un pitch">
          Trece criterios tomados de la metodología del SENA (2018) y de la literatura consultada. Los primeros siete miran <strong>qué dices</strong>; los últimos seis, <strong>cómo lo dices</strong>. Cuando pidas observaciones con inteligencia artificial en la etapa Reporte, el análisis se hace contra estos mismos criterios.
        </Encabezado>
        <div className="grid gap-5 md:grid-cols-2">
          {CRITERIOS.map((c, i) => (
            <Card key={c.n} className={c.g === "forma" ? "border-brand-200 bg-brand-50/60" : ""}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base">{String(i + 1).padStart(2, "0")}. {c.n}</h3>
                <span className="shrink-0 rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-semibold text-brand-800">{c.g === "contenido" ? "Qué dices" : "Cómo lo dices"}</span>
              </div>
              <p className="mt-2 text-sm text-slate-600">{c.d}</p>
            </Card>
          ))}
        </div>
        <div className="mt-8 rounded-2xl bg-slate-100 p-6 sm:p-8">
          <h3 className="text-sm uppercase tracking-wider">Fuentes</h3>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
            {FUENTES.map((f) => <li key={f}>{f}</li>)}
          </ul>
        </div>
      </section>

      <div>
        <Link to="/pitch/practica" className={botonClase("primary", "lg")}>Ir a practicar →</Link>
      </div>
    </div>
  );
}
