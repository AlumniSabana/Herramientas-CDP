/* PDF genérico de consolidados administrativos: KPIs + una o varias tablas.
   Solo cifras y datos de identificación que el panel ya muestra; nunca transcripciones ni texto de portafolios.
   jsPDF se importa al descargar para no cargar su peso al abrir el panel. */
import logoBlanco from "@/assets/logo-talenthub-blanco.png";

export type TablaPDF = { titulo: string; cabeceras: string[]; filas: string[][] };
export type OpcionesConsolidadoPDF = {
  titulo: string;
  subtitulo?: string;
  kpis: { etiqueta: string; valor: string | number }[];
  tablas: TablaPDF[];
  archivo: string;
};

type RGB = [number, number, number];
const AZUL: RGB = [0, 19, 91];
const AZUL_SUAVE: RGB = [238, 242, 248];
const TINTA: RGB = [31, 41, 55];
const TENUE: RGB = [107, 114, 128];
const LINEA: RGB = [217, 225, 239];

// Las fuentes base del PDF solo traen Latin-1 y unos signos de cp1252: lo demás se descarta.
const IMPRIMIBLE = /[ -ÿ€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]/;
const seguro = (t: unknown) => [...String(t ?? "")].map((c) => (IMPRIMIBLE.test(c) ? c : c === "→" ? "->" : "")).join("");

async function logoDataUrl(): Promise<string | null> {
  try {
    const blob = await (await fetch(logoBlanco)).blob();
    return await new Promise((ok, mal) => {
      const r = new FileReader();
      r.onload = () => ok(String(r.result));
      r.onerror = mal;
      r.readAsDataURL(blob);
    });
  } catch {
    return null; // sin logo el PDF sale igual
  }
}

export async function descargarConsolidadoPDF(o: OpcionesConsolidadoPDF) {
  const { jsPDF } = await import("jspdf");
  // Una tabla de más de cinco columnas se lee mejor en horizontal.
  const horizontal = o.tablas.some((t) => t.cabeceras.length > 5);
  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: horizontal ? "landscape" : "portrait" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 14;
  const ANCHO = W - M * 2;
  const PIE = 14;
  let y = 0;

  const ahora = new Date().toLocaleString("es-CO", { dateStyle: "long", timeStyle: "short" });
  const logo = await logoDataUrl();

  const cabeceraPrimera = () => {
    doc.setFillColor(...AZUL);
    doc.rect(0, 0, W, 34, "F");
    let x = M;
    if (logo) {
      doc.addImage(logo, "PNG", M, 10, 30, 30 * (140 / 306));
      x = M + 36;
    }
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(17);
    doc.text(seguro(o.titulo), x, 16);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    if (o.subtitulo) doc.text(seguro(o.subtitulo), x, 22.5, { maxWidth: W - x - M });
    doc.text(seguro("Generado el " + ahora), x, 28.5);
    y = 44;
  };

  const cabeceraSiguiente = () => {
    doc.setTextColor(...TENUE);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(seguro(o.titulo), M, 10);
    doc.setDrawColor(...LINEA);
    doc.line(M, 12, W - M, 12);
    y = 20;
  };

  const nuevaPagina = () => {
    doc.addPage();
    cabeceraSiguiente();
  };

  cabeceraPrimera();

  /* ── KPIs: cuadros en fila, con salto si no caben ── */
  if (o.kpis.length) {
    const porFila = Math.min(o.kpis.length, horizontal ? 6 : 4);
    const sep = 4;
    const ancho = (ANCHO - sep * (porFila - 1)) / porFila;
    o.kpis.forEach((k, i) => {
      const col = i % porFila;
      if (i > 0 && col === 0) y += 22;
      const x = M + col * (ancho + sep);
      doc.setFillColor(...AZUL_SUAVE);
      doc.setDrawColor(...LINEA);
      doc.roundedRect(x, y, ancho, 18, 2, 2, "FD");
      doc.setTextColor(...AZUL);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(15);
      doc.text(seguro(k.valor), x + 4, y + 8.5, { maxWidth: ancho - 8 });
      doc.setTextColor(...TENUE);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.text(seguro(k.etiqueta), x + 4, y + 14, { maxWidth: ancho - 8 });
    });
    y += 28;
  }

  /* ── Tablas con cabecera repetida en cada página ── */
  const TAM = 8;
  const INTERL = 3.7;
  for (const t of o.tablas) {
    if (!t.cabeceras.length) continue;
    // Ancho proporcional al contenido típico de cada columna (percentil alto, acotado).
    const peso = t.cabeceras.map((c, i) => {
      const largos = t.filas.map((f) => String(f[i] ?? "").length).sort((a, b) => a - b);
      const p = largos.length ? largos[Math.floor(largos.length * 0.85)] : 0;
      return Math.min(34, Math.max(7, c.length, p));
    });
    const suma = peso.reduce((a, b) => a + b, 0);
    const anchos = peso.map((p) => (p / suma) * ANCHO);

    const filaPDF = (celdas: string[], cabecera: boolean) => {
      doc.setFont("helvetica", cabecera ? "bold" : "normal");
      doc.setFontSize(TAM);
      // Un salto de línea en la celda (p. ej. nombre y correo) se respeta como línea aparte.
      return celdas.map((c, i) => String(c ?? "").split("\n").flatMap((parte) => doc.splitTextToSize(seguro(parte) || "-", anchos[i] - 3) as string[]));
    };
    const dibujar = (lineas: string[][], cabecera: boolean, zebra: boolean) => {
      const alto = Math.max(...lineas.map((l) => l.length)) * INTERL + 3;
      if (y + alto > H - PIE) {
        nuevaPagina();
        encabezadoTabla();
      }
      if (cabecera) {
        doc.setFillColor(...AZUL);
        doc.rect(M, y, ANCHO, alto, "F");
        doc.setTextColor(255, 255, 255);
      } else {
        if (zebra) {
          doc.setFillColor(...AZUL_SUAVE);
          doc.rect(M, y, ANCHO, alto, "F");
        }
        doc.setTextColor(...TINTA);
      }
      doc.setFont("helvetica", cabecera ? "bold" : "normal");
      doc.setFontSize(TAM);
      let x = M;
      lineas.forEach((l, i) => {
        doc.text(l, x + 1.5, y + 4.2, { lineHeightFactor: INTERL / (TAM * 0.3528) });
        x += anchos[i];
      });
      if (!cabecera) {
        doc.setDrawColor(...LINEA);
        doc.line(M, y + alto, M + ANCHO, y + alto);
      }
      y += alto;
    };
    const encabezadoTabla = () => dibujar(filaPDF(t.cabeceras, true), true, false);

    if (y + 30 > H - PIE) nuevaPagina();
    doc.setTextColor(...AZUL);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(seguro(t.titulo), M, y);
    y += 4;
    encabezadoTabla();
    if (!t.filas.length) {
      doc.setTextColor(...TENUE);
      doc.setFont("helvetica", "italic");
      doc.setFontSize(9);
      doc.text("Sin datos.", M + 1.5, y + 5);
      y += 9;
    }
    t.filas.forEach((f, i) => dibujar(filaPDF(f, false), false, i % 2 === 1));
    y += 10;
  }

  /* ── Pie: «Página X de Y» y aviso de datos personales ── */
  const n = doc.getNumberOfPages();
  for (let p = 1; p <= n; p++) {
    doc.setPage(p);
    doc.setDrawColor(...LINEA);
    doc.line(M, H - 11, W - M, H - 11);
    doc.setTextColor(...TENUE);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text("TalentHub UniSabana · Universidad de La Sabana · Contiene datos personales: uso interno", M, H - 6.5);
    doc.text(`Página ${p} de ${n}`, W - M, H - 6.5, { align: "right" });
  }

  doc.save(o.archivo);
}
