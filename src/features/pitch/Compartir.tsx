import { useEffect, useState } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { Alert, Button, Card } from "@/components/ui";
import { mensajeDeError } from "@/lib/supabase";
import { contarRevisores, miCodigo, renovarCodigo, retirarAcceso } from "./datos";

/** Código de 6 dígitos para que un docente revise mis rondas (solo las mías). */
export default function Compartir() {
  const { perfil } = useAuth();
  const [codigo, setCodigo] = useState("");
  const [revisores, setRevisores] = useState(0);
  const [aviso, setAviso] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!perfil) return;
    Promise.all([miCodigo(perfil.id), contarRevisores(perfil.id)])
      .then(([c, n]) => (setCodigo(c), setRevisores(n)))
      .catch((e) => setError(mensajeDeError(e)));
  }, [perfil]);

  if (!perfil) return null;

  const copiar = () => navigator.clipboard.writeText(codigo).then(() => setAviso("Código copiado."), () => setAviso("No se pudo copiar: selecciónalo y cópialo a mano."));
  const renovar = () => renovarCodigo().then((c) => (setCodigo(c), setAviso("Código nuevo. Quienes ya lo usaron conservan su acceso.")), (e) => setError(mensajeDeError(e)));
  const retirar = () => retirarAcceso(perfil.id).then(() => (setRevisores(0), setAviso("Acceso retirado.")), (e) => setError(mensajeDeError(e)));

  return (
    <Card>
      <h3 className="text-xl">Compartir con un docente</h3>
      <p className="mt-2 text-sm text-slate-600">
        Dale este código a la persona que va a revisar tus pitch. Con él podrá ver <strong>todas tus rondas y tus grabaciones guardadas</strong>, y nada de nadie más. Tú decides cuándo retirarle el acceso.
      </p>
      <p className="mt-5 select-all font-mono text-4xl font-semibold tracking-[0.3em] text-brand-900" aria-label={`Tu código: ${codigo.split("").join(" ")}`}>{codigo || "······"}</p>
      <p className="mt-2 text-sm text-slate-500">{revisores === 0 ? "Nadie ha usado tu código." : `${revisores} ${revisores === 1 ? "persona tiene" : "personas tienen"} acceso a tus rondas.`}</p>
      {error && <Alert tono="error" className="mt-4">{error}</Alert>}
      {aviso && <p role="status" className="mt-4 text-sm text-slate-600">{aviso}</p>}
      <div className="mt-5 flex flex-wrap gap-3">
        <Button size="sm" disabled={!codigo} onClick={() => void copiar()}>Copiar código</Button>
        <Button size="sm" variant="secondary" onClick={() => void renovar()}>Generar otro código</Button>
        {revisores > 0 && <Button size="sm" variant="secondary" onClick={() => void retirar()}>Retirar el acceso a todos</Button>}
      </div>
    </Card>
  );
}
