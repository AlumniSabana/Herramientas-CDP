import { useEffect, useState } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { conGrabacion, guardarIntento, mb, MAX_INTENTOS_GUARDADOS, quitarGrabacion, urlGrabacion, type Ronda } from "./datos";
import { usePitch } from "./PitchContext";
import { fechaCorta } from "./piezas";

const mensaje = (e: unknown) => (e instanceof Error ? e.message : (e as { message?: string })?.message ?? "error desconocido");

/** Reproductor de audio o video con la fuente que se le pase. */
export function Reproductor({ src, tipo }: { src: string; tipo: "audio" | "video" }) {
  return tipo === "video" ? (
    <video src={src} controls playsInline className="max-h-96 w-full rounded-lg bg-black" />
  ) : (
    <audio src={src} controls className="w-full" />
  );
}

/* ───────── Al terminar: «¿Quieres guardar este intento?» ───────── */
export function GuardarIntento() {
  const { reporte, setReporte, historial, recargarHistorial } = usePitch();
  const { perfil } = useAuth();
  const [estado, setEstado] = useState<"decidiendo" | "subiendo" | "guardado">("decidiendo");
  const [error, setError] = useState("");
  const [borrada, setBorrada] = useState<Ronda | null>(null);
  const [elegida, setElegida] = useState("");

  const medio = reporte?.medio ?? null;
  // El enlace se crea y se revoca en el mismo efecto: con useMemo, React (StrictMode) revocaba
  // el enlace al remontar y el video quedaba sin fuente.
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!medio) return;
    const u = URL.createObjectURL(medio.blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [medio]);

  if (estado === "guardado") {
    return (
      <Alert tono="ok">
        Intento guardado.{borrada ? ` Se borró el del ${fechaCorta(borrada.creada_en)}.` : ""} Lo encuentras en tu historial, más abajo.
      </Alert>
    );
  }
  if (!perfil || !medio || !url || !reporte) return null;

  const previas = conGrabacion(historial).filter((r) => r.id !== reporte.idGuardado);
  const lleno = previas.length >= MAX_INTENTOS_GUARDADOS;

  const guardar = async () => {
    if (!reporte.idGuardado) return;
    setEstado("subiendo");
    setError("");
    try {
      setBorrada(await guardarIntento(perfil.id, reporte.idGuardado, medio, historial, previas.find((r) => r.id === elegida)));
      setReporte((r) => (r ? { ...r, medio: null } : r));
      await recargarHistorial();
      setEstado("guardado");
    } catch (e) {
      setError(mensaje(e));
      setEstado("decidiendo");
    }
  };

  return (
    <Card className="border-brand-200">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xl">¿Quieres guardar este intento?</h3>
        <Badge>{medio.tipo === "video" ? "Audio y video" : "Solo audio"} · {mb(medio.blob.size)}</Badge>
      </div>
      <p className="mt-3 text-sm text-slate-600">
        Escúchate{medio.tipo === "video" ? " y mírate" : ""} ahora y decide. Si lo guardas, queda en tu cuenta para que puedas volver a analizarlo; <strong>solo tú puedes verlo</strong>, salvo la persona a la que le des tu código. Si no, se descarta al salir de esta página. Se guardan máximo {MAX_INTENTOS_GUARDADOS} intentos por persona.
      </p>
      <div className="mt-5">
        <Reproductor src={url} tipo={medio.tipo} />
      </div>
      {lleno && (
        <fieldset className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4">
          <legend className="px-2 text-sm font-semibold text-amber-900">Ya tienes {MAX_INTENTOS_GUARDADOS} intentos guardados. ¿Cuál quieres borrar para guardar este?</legend>
          <div className="space-y-2">
            {previas.map((r) => (
              <label key={r.id} className="flex cursor-pointer items-center gap-3 rounded-lg bg-white p-3 text-sm">
                <input type="radio" name="borrar" className="size-4 accent-brand-700" checked={elegida === r.id} onChange={() => setElegida(r.id)} />
                <span>{fechaCorta(r.creada_en)} · {r.tipo_nombre || r.tipo} · puntaje {r.puntaje} · {r.media_tipo === "video" ? "audio y video" : "audio"}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {error && <Alert tono="error" className="mt-5">{error}</Alert>}
      {!reporte.idGuardado && <p className="mt-5 text-sm text-slate-500">Primero hay que guardar la ronda en tu cuenta; usa el botón de más abajo.</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button disabled={estado === "subiendo" || !reporte.idGuardado || (lleno && !elegida)} onClick={() => void guardar()}>
          {estado === "subiendo" ? "Guardando…" : lleno ? "Borrar el elegido y guardar este" : "Guardar este intento"}
        </Button>
        <Button variant="secondary" disabled={estado === "subiendo"} onClick={() => setReporte((r) => (r ? { ...r, medio: null } : r))}>
          No guardar
        </Button>
      </div>
    </Card>
  );
}

/* ───────── En el historial: ver o borrar un intento guardado ───────── */
export function IntentoGuardado({ r }: { r: Ronda }) {
  const { recargarHistorial } = usePitch();
  const [url, setUrl] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  if (!r.media_path || !r.media_tipo) return null;
  const tipo = r.media_tipo;

  const abrir = async () => {
    setCargando(true);
    setError("");
    try {
      setUrl(await urlGrabacion(r.media_path!));
    } catch (e) {
      setError(mensaje(e));
    } finally {
      setCargando(false);
    }
  };
  const quitar = async () => {
    try {
      await quitarGrabacion(r);
      setUrl(null);
      await recargarHistorial();
    } catch (e) {
      setError(mensaje(e));
    }
  };

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg">Intento guardado</h3>
        <Badge>{tipo === "video" ? "Audio y video" : "Solo audio"}{r.media_bytes ? ` · ${mb(r.media_bytes)}` : ""}</Badge>
      </div>
      {url ? <div className="mt-4"><Reproductor src={url} tipo={tipo} /></div> : null}
      {error && <Alert tono="error" className="mt-4">{error}</Alert>}
      <div className="mt-4 flex flex-wrap gap-3">
        {!url && <Button size="sm" disabled={cargando} onClick={() => void abrir()}>{cargando ? "Abriendo…" : tipo === "video" ? "Ver el intento" : "Escuchar el intento"}</Button>}
        <Button size="sm" variant="secondary" onClick={() => void quitar()}>Eliminar la grabación</Button>
      </div>
    </Card>
  );
}
