import { Link, NavLink, Navigate, Route, Routes } from "react-router-dom";
import { botonClase, Contenedor, cx } from "@/components/ui";
import { PitchProvider } from "./PitchContext";
import Conoce from "./Conoce";
import Aprende from "./Aprende";
import Prepara from "./Prepara";
import Practica from "./Practica";
import Reporte from "./Reporte";

const ETAPAS = [
  { to: "/pitch", n: "01", texto: "Conoce", fin: true },
  { to: "/pitch/aprende", n: "02", texto: "Aprende" },
  { to: "/pitch/prepara", n: "03", texto: "Prepara" },
  { to: "/pitch/practica", n: "04", texto: "Practica" },
  { to: "/pitch/reporte", n: "05", texto: "Reporte" },
];

export default function PitchPage() {
  return (
    <PitchProvider>
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-700 text-white">
        <div aria-hidden className="absolute -right-24 -top-24 size-96 rounded-full bg-brand-500/30 blur-3xl" />
        <Contenedor className="relative grid gap-10 py-14 sm:py-20 xl:grid-cols-[1.5fr_1fr] xl:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-300">Estudio digital de producción de pitch con inteligencia artificial</p>
            <h1 className="mt-4 text-4xl text-white sm:text-5xl">
              Tienes unos minutos. <span className="text-brand-300">Haz que tus ideas dejen huella.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-brand-100">
              Aprende qué es un pitch, construye tu primera versión y practícala en voz alta con una guía de ritmo. Recibe un reporte que te ayude a reconocer tus fortalezas y descubrir qué ajustar para comunicar con más claridad, seguridad e impacto.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/pitch/aprende" className={botonClase("onDark", "lg")}>
                Iniciar mi pitch →
              </Link>
              <Link to="/revisar" className={botonClase("ghost", "lg", "border border-white/40 text-white hover:bg-white/10")}>
                Revisar Pitch
              </Link>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur">
              <p className="text-sm text-brand-100">Tendrás</p>
              <Link to="/pitch#escenarios" className="mt-1 block text-2xl font-semibold text-white underline decoration-brand-300 underline-offset-4 hover:text-brand-200">
                6 escenarios de práctica
              </Link>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur">
              <p className="text-sm text-brand-100">Podrás elegir en diferentes formatos de duración</p>
              <p className="mt-1 text-3xl font-semibold text-white">1 · 3 · 5 · 10</p>
              <p className="mt-1 text-sm text-brand-100">minutos, según la necesidad.</p>
            </div>
          </div>
        </Contenedor>
      </section>

      <nav aria-label="Etapas del entrenamiento" className="sticky top-16 z-30 border-b border-line bg-white/95 backdrop-blur">
        <Contenedor className="flex gap-2 overflow-x-auto py-3">
          {ETAPAS.map((e) => (
            <NavLink
              key={e.to}
              to={e.to}
              end={e.fin}
              className={({ isActive }) =>
                cx(
                  "flex shrink-0 items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors",
                  isActive ? "bg-brand-900 text-white" : "text-slate-600 hover:bg-brand-50 hover:text-brand-900",
                )
              }
            >
              <span className="text-xs opacity-70">{e.n}</span>
              {e.texto}
            </NavLink>
          ))}
        </Contenedor>
      </nav>

      <Contenedor className="py-12 sm:py-16">
        <Routes>
          <Route index element={<Conoce />} />
          <Route path="aprende" element={<Aprende />} />
          <Route path="prepara" element={<Prepara />} />
          <Route path="practica" element={<Practica />} />
          <Route path="reporte" element={<Reporte />} />
          <Route path="*" element={<Navigate to="/pitch" replace />} />
        </Routes>
      </Contenedor>
    </PitchProvider>
  );
}
