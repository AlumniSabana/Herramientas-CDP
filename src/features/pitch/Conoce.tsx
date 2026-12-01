import { Link, useNavigate } from "react-router-dom";
import { Alert, botonClase, Card } from "@/components/ui";
import { Encabezado } from "./Aprende";
import { TAXONOMIA, TIPOS, type TipoId } from "./contenido";
import { usePitch } from "./PitchContext";

export default function Conoce() {
  const { elegirTipo } = usePitch();
  const navegar = useNavigate();
  const irAEscenario = (t: TipoId) => {
    elegirTipo(t, true);
    navegar("/pitch/prepara");
  };

  return (
    <div className="space-y-20">
      <section>
        <Encabezado eyebrow="Taxonomía" titulo="Los ocho tipos que reconoce la literatura">
          Sabaj y colegas (2020) clasifican el pitch según cuatro criterios: <strong>duración</strong>, <strong>audiencia</strong>, <strong>objetivo</strong> y <strong>formato</strong>. De ahí salen ocho tipos que conviene distinguir, porque confundirlos es la causa más común de un pitch que no encaja con la sala.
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
              {TAXONOMIA.map((t) => (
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
        <Alert className="mt-6">
          El <strong>pitch deck</strong> y el <strong>video pitch</strong> no son escenarios de práctica oral: el primero es el soporte visual que acompaña al discurso y el segundo es el medio por el que se entrega. Por eso esta herramienta no los cronometra, aunque el guion que armes aquí sirve de base para ambos.
        </Alert>
      </section>

      <section>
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
