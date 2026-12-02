import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { botonClase, Card, Eyebrow } from "@/components/ui";
import { Encabezado } from "./Aprende";
import { TAXONOMIA, TIPOS, type TipoId } from "./contenido";
import { usePitch } from "./PitchContext";

export default function Conoce() {
  const { elegirTipo } = usePitch();
  const navegar = useNavigate();
  const { hash } = useLocation();
  // React Router no se desplaza solo hacia un #ancla: se hace aquí (p. ej. desde la portada del pitch).
  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }, [hash]);
  const irAEscenario = (t: TipoId) => {
    elegirTipo(t, true);
    navegar("/pitch/prepara");
  };

  return (
    <div className="space-y-20">
      <section>
        <Encabezado eyebrow="Taxonomía" titulo="Los tipos de pitch">
          Sabaj y colegas (2020) clasifican el pitch según cuatro criterios: <strong>duración</strong>, <strong>audiencia</strong>, <strong>objetivo</strong> y <strong>formato</strong>. Conviene distinguir estos seis tipos, porque confundirlos es la causa más común de un pitch que no encaja con la sala.
        </Encabezado>
        <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-card">
          <table className="w-full min-w-[56rem] text-left text-sm">
            <thead className="bg-brand-50 text-xs uppercase tracking-wider text-brand-800">
              <tr>
                {["Tipo", "Qué es", "Objetivo", "Duración", "Audiencia", "Rasgo distintivo"].map((h) => (
                  <th key={h} className="px-5 py-4 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 align-top">
              {TAXONOMIA.filter((t) => t.practica).map((t) => (
                <tr key={t.tipo}>
                  <td className="px-5 py-4 font-semibold text-brand-900">
                    {t.practica ? (
                      <button onClick={() => irAEscenario(t.practica!)} className="text-left underline decoration-brand-300 underline-offset-4 hover:text-brand-600">
                        {t.tipo}
                      </button>
                    ) : (
                      t.tipo
                    )}
                  </td>
                  <td className="px-5 py-4 text-slate-600">{t.que}</td>
                  <td className="px-5 py-4 text-slate-600">{t.objetivo}</td>
                  <td className="px-5 py-4 whitespace-nowrap text-slate-600">{t.dur}</td>
                  <td className="px-5 py-4 text-slate-600">{t.audiencia}</td>
                  <td className="px-5 py-4 text-slate-600">{t.rasgo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-12">
          <Eyebrow className="mb-2">Formatos</Eyebrow>
          <h3 className="text-2xl">Acompaña tu pitch con diapositivas o genera un formato audiovisual</h3>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {TAXONOMIA.filter((t) => !t.practica).map((t) => (
              <Card key={t.tipo}>
                <h4 className="text-xl">{t.tipo}</h4>
                <p className="mt-2 text-slate-600">{t.que}</p>
                <dl className="mt-5 space-y-3 border-t border-slate-100 pt-5 text-sm">
                  {[["Objetivo", t.objetivo], ["Duración", t.dur], ["Audiencia", t.audiencia], ["Rasgo", t.rasgo]].map(([k, v]) => (
                    <div key={k} className="grid gap-1 sm:grid-cols-[6rem_1fr]">
                      <dt className="font-semibold text-brand-900">{k}</dt>
                      <dd className="text-slate-600">{v}</dd>
                    </div>
                  ))}
                </dl>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="escenarios" className="scroll-mt-32">
        <Encabezado eyebrow="Escenarios de práctica" titulo="Seis escenarios para ensayar">
          El mismo esqueleto, distinta carga. Lo que cambia es qué movimiento se lleva el mayor tiempo y qué espera oír quien está al frente. Cada uno viene con su guion cronometrado en la etapa Prepara.
        </Encabezado>
        <div className="grid gap-6 md:grid-cols-2">
          {(Object.entries(TIPOS) as [TipoId, (typeof TIPOS)[TipoId]][]).map(([k, t]) => (
            <Card key={k} className="flex flex-col">
              <h3 className="text-xl">{t.nombre}</h3>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-brand-600">{t.familia}</p>
              <p className="mt-3 text-slate-600">{t.desc}</p>
              <dl className="mt-5 space-y-3 border-t border-slate-100 pt-5 text-sm">
                {[["Audiencia", t.audiencia], ["Qué buscan", t.buscan], ["Riesgo", t.riesgo]].map(([a, b]) => (
                  <div key={a} className="grid gap-1 sm:grid-cols-[6.5rem_1fr]">
                    <dt className="font-semibold text-brand-900">{a}</dt>
                    <dd className="text-slate-600">{b}</dd>
                  </div>
                ))}
              </dl>
              <button onClick={() => irAEscenario(k)} className={botonClase("secondary", "sm", "mt-6 self-start")}>
                Ensayar este escenario →
              </button>
            </Card>
          ))}
        </div>
      </section>

      <div className="text-center">
        <Link to="/pitch/aprende" className={botonClase("primary", "lg")}>Aprender a construirlo →</Link>
      </div>
    </div>
  );
}
