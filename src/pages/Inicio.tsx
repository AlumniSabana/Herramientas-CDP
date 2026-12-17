import { Link } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import { botonClase, Contenedor, Eyebrow } from "@/components/ui";
import estudiantes from "@/assets/hero-estudiantes.webp";

const HERRAMIENTAS = [
  {
    to: "/portafolio",
    etiqueta: "Evidencia",
    titulo: "Construye tu portafolio profesional",
    texto:
      "Tu hoja de vida resume lo que has hecho; tu portafolio lo demuestra. Te guiamos por las cinco secciones, con ejemplos y evidencia adaptados a tu programa, y lo descargas en PDF.",
    puntos: ["Cinco secciones guiadas", "Ejemplos según tu programa", "Revisión con IA antes de publicar", "Se guarda en tu cuenta"],
    cta: "Abrir el portafolio",
    icono: <path d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7z" />,
  },
  {
    to: "/pitch",
    etiqueta: "Presencia",
    titulo: "Estudio de Pitch",
    texto:
      "Practica tu pitch en voz alta contra el reloj y recibe un reporte con lo que se puede medir: duración, ritmo, fluidez, estructura, concreción, cierre y presencia visual.",
    puntos: ["Reporte inmediato", "Muletillas y ritmo", "Práctica con cámara opcional", "Guardar tu intento es opcional"],
    cta: "Practicar mi pitch",
    icono: (
      <>
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
      </>
    ),
  },
];

const PASOS = [
  { n: "1", t: "Crea tu cuenta", d: "Con tu correo @unisabana.edu.co. Un solo acceso sirve para todas las herramientas." },
  { n: "2", t: "Trabaja a tu ritmo", d: "Escribe tu portafolio por secciones o ensaya tu pitch cuantas veces quieras." },
  { n: "3", t: "Mejora con datos", d: "Compara tus rondas, revisa las observaciones y llega a la asesoría con algo concreto." },
];

export default function Inicio() {
  const { session, perfil } = useAuth();
  const nombre = perfil?.nombre?.split(" ")[0];

  return (
    <>
      {/* Escritorio: portada a la izquierda (mitad de la vista) y las dos herramientas apiladas a la derecha, del mismo alto. */}
      <Contenedor className="grid gap-6 pt-8 lg:grid-cols-2">
        <section className="relative isolate flex flex-col overflow-hidden rounded-2xl bg-brand-900 pt-10 text-white shadow-card lg:min-h-[34rem]">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(40rem_26rem_at_90%_-10%,var(--color-brand-600),transparent_60%),radial-gradient(30rem_20rem_at_0%_110%,var(--color-brand-700),transparent_60%)]" />

          <div className="px-7 sm:px-10">
            <Eyebrow className="!text-brand-300">TalentHub UniSabana · Alumni</Eyebrow>
            <h1 className="mt-4 text-3xl leading-[1.15] text-white sm:text-4xl">
              {session && nombre ? (
                <>Hola, {nombre}. Sigue construyendo tu perfil profesional.</>
              ) : (
                <>Prepárate con las herramientas de TalentHub UniSabana.</>
              )}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-brand-100">
              Dos herramientas de acceso abierto para la comunidad de La Sabana: una para construir la evidencia de lo que has hecho, otra para aprender a contarlo en voz alta.
            </p>
          </div>

          {/* Todo el espacio restante es para la foto, pegada al borde inferior. */}
          <div className="mt-auto flex justify-center px-7 pt-6 sm:px-10">
            <img
              src={estudiantes}
              alt="Dos estudiantes de La Sabana revisando una tablet"
              className="pointer-events-none hidden h-72 w-auto select-none sm:block lg:h-[21rem]"
            />
          </div>
        </section>

        <div className="flex flex-col gap-6">
          {HERRAMIENTAS.map((h) => (
            <article key={h.to} className="group flex flex-1 flex-col rounded-xl border border-line bg-white p-6 shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-lift sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-lg bg-brand-900 text-white">
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    {h.icono}
                  </svg>
                </span>
                <Eyebrow>{h.etiqueta}</Eyebrow>
              </div>
              <h2 className="mt-4 text-2xl">{h.titulo}</h2>
              <p className="mt-2 text-sm text-slate-600">{h.texto}</p>
              <ul className="mt-4 grid gap-x-5 gap-y-2 text-xs text-slate-700 sm:grid-cols-2">
                {h.puntos.map((p) => (
                  <li key={p} className="flex items-start gap-2">
                    <svg viewBox="0 0 20 20" className="mt-0.5 size-3.5 shrink-0 text-brand-600" fill="currentColor" aria-hidden>
                      <path d="M7.6 13.4 4.2 10l-1.2 1.2 4.6 4.6L17 6.4 15.8 5.2z" />
                    </svg>
                    {p}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-5">
                <Link to={h.to} className={botonClase("primary", "md")}>
                  {h.cta}
                  <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </Contenedor>

      <Contenedor className="mt-16">
        <div className="max-w-2xl">
          <Eyebrow>Cómo funciona</Eyebrow>
          <h2 className="mt-3 text-3xl sm:text-4xl">Tres pasos, una sola cuenta</h2>
        </div>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {PASOS.map((p) => (
            <li key={p.n} className="rounded-xl border border-line bg-white p-7">
              <span className="flex size-10 items-center justify-center rounded-full bg-brand-100 text-base font-bold text-brand-800">{p.n}</span>
              <h3 className="mt-5 text-lg">{p.t}</h3>
              <p className="mt-2 text-sm text-slate-600">{p.d}</p>
            </li>
          ))}
        </ol>
      </Contenedor>

      <Contenedor className="mt-12 pb-12">
        <div className="rounded-2xl bg-brand-50 px-8 py-10 sm:px-12">
          <h2 className="text-2xl">Tu información es tuya</h2>
          <p className="mt-3 max-w-3xl text-slate-700">
            Tu grabación solo se guarda si, al terminar un pitch, tú eliges guardarla (máximo tres intentos) y solo tú puedes verla, salvo quien tú elijas con tu código de 6 dígitos. Lo que escribes en tu portafolio solo lo lee quien lo escribe; el Centro ve únicamente cifras de avance. Las observaciones con inteligencia artificial se generan solo cuando tú las pides.
          </p>
        </div>
      </Contenedor>
    </>
  );
}
