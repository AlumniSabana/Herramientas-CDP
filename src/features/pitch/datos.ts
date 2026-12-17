/* Acceso a datos del Estudio de Pitch. Sin cuenta no se guarda nada: estas funciones
   solo se llaman con sesión iniciada. */
import { supabase } from "@/lib/supabase";
import { normalizarObservaciones, observacionesAPlano, observacionesSerializar, type Obs } from "./observaciones";
import type { RondaNueva } from "./analisis";

export type Ronda = RondaNueva & {
  id: string;
  usuario_id: string;
  observaciones: string | null;
  media_path: string | null;
  media_tipo: "audio" | "video" | null;
  media_bytes: number | null;
};
export type RondaAdmin = Ronda & { correo: string; nombre: string; facultad: string; programa: string; es_admin: boolean };
export type PerfilAdmin = { id: string; correo: string; nombre: string; facultad: string; programa: string; rol: "usuario" | "admin"; creado_en: string; ultimo_acceso: string | null };

/* ───────── Historial propio ───────── */
export async function listarRondas(uid: string): Promise<Ronda[]> {
  // El filtro por usuario es explícito: el administrador puede leer todas por política, y su
  // historial no debe mostrar las de los demás.
  const { data, error } = await supabase.from("rondas").select("*").eq("usuario_id", uid).order("creada_en", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Ronda[];
}

export async function guardarRonda(uid: string, r: RondaNueva): Promise<Ronda> {
  const { data, error } = await supabase.from("rondas").insert({ ...r, usuario_id: uid }).select().single();
  if (error) throw error;
  return data as Ronda;
}

// Una fila borrada no arrastra su archivo: primero se retira la grabación, si la tiene.
export async function borrarRonda(id: string) {
  const { data } = await supabase.from("rondas").select("media_path").eq("id", id).maybeSingle();
  if (data?.media_path) await supabase.storage.from(BUCKET).remove([data.media_path]);
  const { error } = await supabase.from("rondas").delete().eq("id", id);
  if (error) throw error;
}

export async function borrarTodas(uid: string) {
  const { data } = await supabase.from("rondas").select("media_path").eq("usuario_id", uid).not("media_path", "is", null);
  const rutas = (data ?? []).map((x) => x.media_path as string);
  if (rutas.length) await supabase.storage.from(BUCKET).remove(rutas);
  const { error } = await supabase.from("rondas").delete().eq("usuario_id", uid);
  if (error) throw error;
}

/* ───────── Grabación del intento (opcional, máximo 3 por persona) ─────────
   Solo se sube si la persona lo pide al terminar. La base impone el tope de 3
   (política de storage); aquí se borra el que la persona elija antes de subir uno nuevo. */
export const BUCKET = "pitch-media";
export const MAX_INTENTOS_GUARDADOS = 3;
export const TOPE_BYTES = 45 * 1024 * 1024; // el bucket admite 50 MB; se deja margen

export type Medio = { blob: Blob; tipo: "audio" | "video" };

/** Intentos con grabación, del más antiguo al más reciente. */
export const conGrabacion = (rs: Ronda[]) =>
  rs.filter((r) => r.media_path).sort((a, b) => a.creada_en.localeCompare(b.creada_en));

export const mb = (bytes: number) => (bytes / 1024 / 1024).toFixed(1).replace(".", ",") + " MB";

export async function quitarGrabacion(r: Pick<Ronda, "id" | "media_path">) {
  if (!r.media_path) return;
  const { error } = await supabase.storage.from(BUCKET).remove([r.media_path]);
  if (error) throw error;
  const { error: e2 } = await supabase.from("rondas").update({ media_path: null, media_tipo: null, media_bytes: null }).eq("id", r.id);
  if (e2) throw e2;
}

/** Sube la grabación de la ronda. Si ya hay 3 guardadas, `reemplazar` (elegida por la persona) se borra antes. */
export async function guardarIntento(uid: string, rondaId: string, medio: Medio, historial: Ronda[], reemplazar?: Ronda): Promise<Ronda | null> {
  if (medio.blob.size > TOPE_BYTES) {
    throw new Error(`La grabación pesa ${mb(medio.blob.size)} y el máximo es ${mb(TOPE_BYTES)}. Practica un pitch más corto.`);
  }
  const previas = conGrabacion(historial).filter((r) => r.id !== rondaId);
  let borrada: Ronda | null = null;
  if (previas.length >= MAX_INTENTOS_GUARDADOS) {
    if (!reemplazar || !previas.some((r) => r.id === reemplazar.id)) throw new Error("Elige cuál de tus intentos guardados quieres borrar.");
    borrada = reemplazar;
    await quitarGrabacion(borrada);
  }
  const mime = (medio.blob.type.split(";")[0] || (medio.tipo === "video" ? "video/webm" : "audio/webm")).toLowerCase();
  const ruta = `${uid}/${rondaId}.${mime.includes("mp4") ? "mp4" : mime.includes("ogg") ? "ogg" : "webm"}`;
  const { error } = await supabase.storage.from(BUCKET).upload(ruta, medio.blob, { contentType: mime, upsert: true });
  if (error) throw error;
  const { error: e2 } = await supabase.from("rondas").update({ media_path: ruta, media_tipo: medio.tipo, media_bytes: medio.blob.size }).eq("id", rondaId);
  if (e2) {
    await supabase.storage.from(BUCKET).remove([ruta]);
    throw e2;
  }
  return borrada;
}

/** Enlace temporal (10 min) para reproducir un intento guardado. */
export async function urlGrabacion(ruta: string): Promise<string> {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(ruta, 600);
  if (error || !data) throw error ?? new Error("No se pudo abrir la grabación.");
  return data.signedUrl;
}

export async function guardarObservaciones(id: string, texto: string) {
  const { error } = await supabase.from("rondas").update({ observaciones: texto }).eq("id", id);
  if (error) throw error;
}

/* ───────── Compartir con un docente por código de 6 dígitos ─────────
   Quien canjea el código ve solo a esa persona (política RLS por vínculo, ver
   20261210000000_pitch_compartir.sql). */
export type Estudiante = { id: string; nombre: string; correo: string; facultad: string; programa: string };

export async function miCodigo(uid: string): Promise<string> {
  const { data, error } = await supabase.from("perfiles").select("codigo_compartir").eq("id", uid).single();
  if (error) throw error;
  return data.codigo_compartir as string;
}

export async function renovarCodigo(): Promise<string> {
  const { data, error } = await supabase.rpc("renovar_codigo");
  if (error) throw error;
  return data as string;
}

export async function canjearCodigo(codigo: string): Promise<string> {
  const { data, error } = await supabase.rpc("canjear_codigo", { p_codigo: codigo });
  if (error) throw error;
  return data as string;
}

/** Cuántas personas ven mis rondas ahora. */
export async function contarRevisores(uid: string): Promise<number> {
  const { count, error } = await supabase.from("pitch_revisores").select("*", { count: "exact", head: true }).eq("estudiante_id", uid);
  if (error) throw error;
  return count ?? 0;
}

export async function retirarAcceso(uid: string) {
  const { error } = await supabase.from("pitch_revisores").delete().eq("estudiante_id", uid);
  if (error) throw error;
}

/** Estudiantes cuyo código canjeé. */
export async function listarEstudiantes(uid: string): Promise<Estudiante[]> {
  const v = await supabase.from("pitch_revisores").select("estudiante_id").eq("revisor_id", uid);
  if (v.error) throw v.error;
  const ids = (v.data ?? []).map((x) => x.estudiante_id as string);
  if (!ids.length) return [];
  const p = await supabase.from("perfiles").select("id, nombre, correo, facultad, programa").in("id", ids);
  if (p.error) throw p.error;
  return (p.data ?? []) as Estudiante[];
}

export async function dejarDeRevisar(uid: string, estudianteId: string) {
  const { error } = await supabase.from("pitch_revisores").delete().eq("revisor_id", uid).eq("estudiante_id", estudianteId);
  if (error) throw error;
}

/* ───────── Edge Function «observaciones» ───────── */
export class ErrorFuncion extends Error {
  constructor(mensaje: string, public estado: number | null) {
    super(mensaje);
  }
}

async function invocar(cuerpo: unknown): Promise<unknown> {
  const { data, error } = await supabase.functions.invoke("observaciones", { body: cuerpo as Record<string, unknown> });
  if (!error) return data;
  const ctx = (error as { context?: unknown }).context;
  const estado = ctx instanceof Response ? ctx.status : null;
  let detalle = "";
  if (ctx instanceof Response) {
    try {
      detalle = String(((await ctx.clone().json()) as { error?: string }).error ?? "");
    } catch {
      /* sin cuerpo legible */
    }
  }
  if (estado === 404 || estado === null) throw new ErrorFuncion("el servicio de IA todavía no está desplegado en Supabase (falta la Edge Function «observaciones»)", estado);
  if (estado === 503) throw new ErrorFuncion("el servicio de IA está desplegado pero le falta la clave del proveedor", estado);
  if (estado === 504) throw new ErrorFuncion("el servicio de IA tardó demasiado. Intenta de nuevo", estado);
  throw new ErrorFuncion(detalle || error.message, estado);
}

/** Con reintento si la función se queda sin recursos (546 / WORKER_LIMIT). */
async function invocarConReintento(cuerpo: unknown) {
  const esperas = [900, 2200];
  for (let i = 0; ; i++) {
    try {
      return await invocar(cuerpo);
    } catch (e) {
      const saturada = e instanceof ErrorFuncion && (e.estado === 546 || /compute resources|worker_limit/i.test(e.message));
      if (i >= esperas.length || !saturada) throw e;
      await new Promise((r) => setTimeout(r, esperas[i]));
    }
  }
}

export type ContextoObs = {
  ronda: RondaNueva;
  persona: { nombre: string; facultad: string; programa: string };
  previas: Ronda[];
};

export async function pedirObservaciones({ ronda, persona, previas }: ContextoObs): Promise<{ obs: Obs; texto: string; plano: string }> {
  const historial = previas.slice(0, 5).map((h) => ({
    fecha: h.creada_en,
    escenario: h.tipo_nombre || h.tipo,
    puntaje: h.puntaje,
    ppm: h.ppm,
    muletillas: h.muletillas_total,
    secciones: h.secciones_cubiertas + "/" + h.secciones_total,
    visual: h.visual?.medida ? { puntaje: h.visual.puntaje, encuadre: h.visual.encuadre, orientacion: h.visual.orientacion, postura: h.visual.postura } : null,
  }));
  const r = await invocarConReintento({ ronda, persona, historial, ronda_numero: previas.length + 1 });
  const obs = normalizarObservaciones(r);
  if (!obs) throw new Error("El servicio de IA no devolvió contenido.");
  return { obs, texto: observacionesSerializar(obs), plano: observacionesAPlano(obs) };
}

/** Sonda sin costo (no llama al modelo). */
export const sondaFuncion = () => invocar({ diagnostico: true }) as Promise<{ version?: string; clave_cargada?: boolean; modelo?: string; tope_diario?: number }>;

/* ───────── Consolidado de administración ───────── */
export type Consolidado = {
  rondas: RondaAdmin[];
  usuarios: PerfilAdmin[];
  cuentasAdmin: number;
  rondasOcultas: number;
  falloPerfiles: string;
};

export async function cargarConsolidado(incluirCentro = false): Promise<Consolidado> {
  const r = await supabase.from("rondas_admin").select("*").order("creada_en", { ascending: false });
  if (r.error) throw r.error;
  let rondas = (r.data ?? []) as RondaAdmin[];
  let usuarios: PerfilAdmin[] = [];
  let falloPerfiles = "";
  let cuentasAdmin = 0;
  let rondasOcultas = 0;

  // «perfiles_admin» trae a todas las personas con sesión alguna vez, hayan practicado o no.
  const u = await supabase.from("perfiles_admin").select("*").not("ultimo_acceso", "is", null).order("creado_en", { ascending: false });
  if (u.error) {
    falloPerfiles = u.error.message;
  } else {
    const todos = (u.data ?? []) as PerfilAdmin[];
    // Las cuentas de administración no son personas atendidas: se quitan de todas las listas.
    cuentasAdmin = todos.filter((x) => x.rol === "admin").length;
    usuarios = incluirCentro ? todos : todos.filter((x) => x.rol !== "admin");
    const permitidos = new Set(usuarios.map((x) => x.correo.toLowerCase()));
    if (permitidos.size) {
      const antes = rondas.length;
      rondas = rondas.filter((x) => permitidos.has(String(x.correo || "").toLowerCase()));
      rondasOcultas = antes - rondas.length;
    } else {
      rondas = incluirCentro ? rondas : rondas.filter((x) => !x.es_admin);
    }
  }
  return { rondas, usuarios, cuentasAdmin, rondasOcultas, falloPerfiles };
}
