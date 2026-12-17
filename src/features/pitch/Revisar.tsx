/* Revisar el pitch de un estudiante con su código de 6 dígitos.
   Quien manda es la base: solo se leen las rondas de las personas cuyo código se canjeó. */
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { Alert, Badge, Button, Card, cx, Cargando, Input, Vacio } from "@/components/ui";
import { mensajeDeError } from "@/lib/supabase";
import { mmss } from "./analisis";
import { canjearCodigo, dejarDeRevisar, listarEstudiantes, listarRondas, mb, urlGrabacion, type Estudiante, type Ronda } from "./datos";
import { Reproductor } from "./Grabacion";
import { FichaRonda, fechaCorta, Semaforo } from "./piezas";

function Grabacion({ r }: { r: Ronda }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  // Al abrir la ronda el reproductor ya está listo (el enlace dura 10 min).
  useEffect(() => {
    setUrl("");
    if (r.media_path) urlGrabacion(r.media_path).then(setUrl, (e) => setError(mensajeDeError(e)));
  }, [r.media_path]);
  if (!r.media_path || !r.media_tipo) return null;
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg">Intento guardado</h3>
        <Badge>{r.media_tipo === "video" ? "Audio y video" : "Solo audio"}{r.media_bytes ? ` · ${mb(r.media_bytes)}` : ""}</Badge>
      </div>
      {url && <div className="mt-4"><Reproductor src={url} tipo={r.media_tipo} /></div>}
      {error && <Alert tono="error" className="mt-4">{error}</Alert>}
    </Card>
  );
}

function Estudiante_({ est, volver }: { est: Estudiante; volver: () => void }) {
  const [rondas, setRondas] = useState<Ronda[] | null>(null);
  const [error, setError] = useState("");
  const [abierta, setAbierta] = useState<string | null>(null);

  useEffect(() => {
    listarRondas(est.id).then(setRondas, (e) => setError(mensajeDeError(e)));
  }, [est.id]);

  const ronda = rondas?.find((r) => r.id === abierta);
  return (
    <div className="space-y-8">
      <button className="text-sm font-semibold text-brand-600 hover:underline" onClick={volver}>← Volver a mis estudiantes</button>
      <div>
        <h2 className="text-2xl">{est.nombre || est.correo}</h2>
        <p className="mt-1 text-sm text-slate-600">{est.correo} · {est.facultad || "Sin facultad"} · {est.programa || "Sin programa"}</p>
      </div>
      {error && <Alert tono="error">{error}</Alert>}
      {!rondas && !error && <Cargando />}
      {rondas && rondas.length === 0 && <Vacio titulo="Esta persona todavía no ha guardado rondas." />}
      {rondas && rondas.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-card">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="bg-brand-50 text-xs uppercase tracking-wider text-brand-800">
              <tr>{["Fecha", "Escenario", "Objetivo", "Real", "Ppm", "Muletillas", "Puntaje", ""].map((h, i) => <th key={i} className="px-4 py-4 font-bold">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rondas.map((r) => (
                <tr key={r.id} className={cx("cursor-pointer hover:bg-brand-50/60", abierta === r.id && "bg-brand-50")} onClick={() => setAbierta(abierta === r.id ? null : r.id)}>
                  <td className="px-4 py-3 tabular-nums">{fechaCorta(r.creada_en)}{r.media_tipo && <span className="ml-2 rounded bg-brand-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-brand-800">{r.media_tipo}</span>}</td>
                  <td className="px-4 py-3">{r.tipo_nombre || r.tipo}</td>
                  <td className="px-4 py-3 tabular-nums">{mmss(r.duracion_objetivo)}</td>
                  <td className="px-4 py-3 tabular-nums">{mmss(r.duracion_real)}</td>
                  <td className="px-4 py-3 tabular-nums">{r.ppm}</td>
                  <td className="px-4 py-3 tabular-nums">{r.muletillas_total}</td>
                  <td className="px-4 py-3"><Semaforo valor={r.puntaje} /></td>
                  <td className="px-4 py-3 font-semibold text-brand-600">{abierta === r.id ? "Cerrar" : "Ver"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {ronda && <Grabacion r={ronda} />}
      {ronda && <FichaRonda r={ronda} />}
    </div>
  );
}

export default function Revisar() {
  const { perfil } = useAuth();
  const [lista, setLista] = useState<Estudiante[] | null>(null);
  const [codigo, setCodigo] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [abierto, setAbierto] = useState<Estudiante | null>(null);

  const cargar = useCallback(() => {
    if (perfil) listarEstudiantes(perfil.id).then(setLista, (e) => setError(mensajeDeError(e)));
  }, [perfil]);
  useEffect(cargar, [cargar]);

  if (!perfil) return null;
  if (abierto) return <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6"><Estudiante_ est={abierto} volver={() => setAbierto(null)} /></div>;

  const canjear = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    setError("");
    try {
      const id = await canjearCodigo(codigo.trim());
      setCodigo("");
      const l = await listarEstudiantes(perfil.id);
      setLista(l);
      setAbierto(l.find((x) => x.id === id) ?? null);
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6">
      <div>
        <Badge>Estudio de Pitch</Badge>
        <h1 className="mt-3 text-3xl">Revisar el pitch de un estudiante</h1>
        <p className="mt-2 text-sm text-slate-600">Escribe el código de 6 dígitos que te dio la persona. Solo verás sus rondas, no las de nadie más. Ella puede retirarte el acceso cuando quiera.</p>
      </div>

      <Card>
        <form onSubmit={(e) => void canjear(e)} className="flex flex-wrap items-end gap-4">
          <Input label="Código" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} placeholder="000000" autoComplete="off" value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ""))} className="w-44" />
          <Button type="submit" disabled={enviando || codigo.length !== 6}>{enviando ? "Verificando…" : "Ver sus pitch"}</Button>
        </form>
        {error && <Alert tono="error" className="mt-4">{error}</Alert>}
      </Card>

      <section aria-labelledby="mis-est" className="space-y-4">
        <h2 id="mis-est" className="text-xl">Tus estudiantes</h2>
        {!lista ? <Cargando /> : lista.length === 0 ? <Vacio titulo="Todavía no has usado ningún código." /> : (
          <ul className="space-y-3">
            {lista.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-white p-4 shadow-card">
                <div>
                  <p className="font-semibold text-brand-900">{s.nombre || s.correo}</p>
                  <p className="text-xs text-slate-500">{s.facultad || "Sin facultad"} · {s.programa || "Sin programa"}</p>
                </div>
                <div className="flex gap-3">
                  <Button size="sm" onClick={() => setAbierto(s)}>Ver pitch</Button>
                  <Button size="sm" variant="secondary" onClick={() => dejarDeRevisar(perfil.id, s.id).then(cargar, (e) => setError(mensajeDeError(e)))}>Quitar</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
