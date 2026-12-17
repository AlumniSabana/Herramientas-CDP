import { Link } from "react-router-dom";
import { Alert, botonClase, Card, Eyebrow } from "@/components/ui";

const MOVIMIENTOS = [
  ["GANCHO", "Abre con tensión, no con tu nombre", "Los primeros diez segundos deciden si te escuchan o si te oyen. Empieza por el problema, un dato que incomode o una pregunta concreta. Las presentaciones se ganan el derecho a existir después del gancho, no antes.", "«El 62 % de los egresados cambia de sector en sus primeros tres años. Casi ninguno sabe explicar por qué ese cambio los hace mejores.»"],
  ["CONTEXTO", "Sitúa a quien escucha", "Quién eres o qué es el proyecto, en una frase funcional. Aquí se dice lo mínimo necesario para que el resto tenga sentido: rol, campo, alcance. Si te extiendes, gastas el reloj en lo que menos te diferencia.", "«Soy ingeniera industrial y llevo cuatro años optimizando cadenas de abastecimiento en retail.»"],
  ["NÚCLEO", "La propuesta de valor, con evidencia", "El corazón del pitch: qué haces, para quién, y por qué funciona. Es el único movimiento donde la especificidad manda. Un número real, un resultado medido o un ejemplo concreto vale más que tres adjetivos.", "«Rediseñé la ruta de despacho de 40 tiendas y bajamos el tiempo de entrega de 72 a 31 horas.»"],
  ["DIFERENCIA", "Por qué tú y no la alternativa", "Quien escucha siempre está comparando, aunque no lo diga. Nombra la alternativa —otro candidato, otra solución, el statu quo— y di qué cambia contigo. Sin este movimiento, tu pitch es intercambiable.", "«La mayoría automatiza la ruta. Nosotros rediseñamos primero el proceso, y por eso el ahorro se sostiene.»"],
  ["CIERRE", "Pide algo específico", "Un pitch que termina en «bueno, eso es todo» desperdicia todo lo anterior. Cierra con la acción concreta que quieres: una reunión, una prueba piloto, una recomendación, la siguiente pregunta. Di qué sigue y quién lo hace.", "«Me gustaría 20 minutos con su equipo de operaciones para mostrarles el modelo aplicado a su red.»"],
];

const ERRORES = [
  ["Empezar por la cronología", "«Estudié X, luego trabajé en Y, después…». Gastas el momento de mayor atención en lo que menos te diferencia."],
  ["Hablar en abstracto", "«Soluciones innovadoras», «alto impacto», «apasionado». Palabras que cualquier persona podría decir de sí misma."],
  ["Correr para que quepa", "Si necesitas acelerar, no te falta tiempo: te sobra contenido. Recortar es una decisión, no un accidente."],
  ["No pedir nada", "Terminar sin una acción concreta deja a quien escucha sin saber qué hacer con lo que acaba de oír."],
  ["Memorizar palabra por palabra", "Suena recitado y se rompe ante cualquier interrupción. Memoriza la estructura y las frases ancla, no el texto."],
  ["Ignorar a quien escucha", "El mismo pitch para un inversionista, un reclutador y un jurado académico. Los tres buscan cosas distintas."],
];

const NO_ES = [
  "Tu hoja de vida leída en voz alta o una improvisación total sin estructura previa.",
  "Un recuento cronológico de todo lo que has hecho.",
  "Una lista de funciones o características del producto.",
  "Un texto memorizado palabra por palabra, que se derrumba si te interrumpen.",
];

export function Encabezado({ eyebrow, titulo, children }: { eyebrow: string; titulo: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 max-w-3xl">
      <Eyebrow className="mb-2">{eyebrow}</Eyebrow>
      <h2 className="text-3xl">{titulo}</h2>
      {children && <p className="mt-3 text-slate-600">{children}</p>}
    </div>
  );
}

export default function Aprende() {
  return (
    <div className="space-y-20">
      <section>
        <Encabezado eyebrow="Fundamento" titulo="¿Qué es un pitch y qué no es?">
          Un pitch es una explicación breve, estructurada y hablada de una idea, un proyecto o de ti mismo, diseñada para que quien escucha entienda el valor y decida dar un paso siguiente.
        </Encabezado>
        <Alert tono="info" className="mb-10">
          <strong>Puedes practicar sin cuenta, y entonces no se guarda absolutamente nada:</strong> ni el audio, ni el video, ni la transcripción, ni el reporte quedan en este navegador ni en ningún servidor. Todo existe solo mientras la pestaña está abierta y desaparece al cerrarla. Si quieres conservar tu historial y ver tu progreso entre rondas, crea una cuenta con tu correo institucional.
        </Alert>
        <div className="grid gap-8 xl:grid-cols-[1.4fr_1fr]">
          <Card className="space-y-5">
            <p className="text-xl font-semibold leading-snug text-brand-900">
              No estás resumiendo información. Estás construyendo, en voz alta y contra el reloj, una razón para que alguien te dedique más tiempo.
            </p>
            <p>Esa es la diferencia que casi nadie hace. Un resumen busca ser completo; un pitch busca ser <strong>memorable y accionable</strong>. Por eso un buen pitch sacrifica detalle a propósito: deja fuera el 80 % de lo que sabes para que el 20 % que importa llegue intacto.</p>
            <p>Tres cosas lo definen. Es <strong>breve</strong>, porque la atención de quien escucha es el recurso escaso. Es <strong>estructurado</strong>, porque una secuencia clara reduce el esfuerzo de comprensión. Y es <strong>hablado</strong>, lo que significa que se entrena con la voz, no leyéndolo: el ritmo, las pausas y la seguridad son parte del mensaje.</p>
            <p>El objetivo nunca es cerrar en el pitch. El objetivo es ganar la siguiente conversación: la entrevista técnica, la reunión con el inversionista, la pregunta del jurado que te deja lucirte.</p>
          </Card>
          <Card className="bg-brand-50">
            <h3 className="text-lg">Un pitch no es…</h3>
            <ul className="mt-4 space-y-4">
              {NO_ES.map((t) => (
                <li key={t} className="flex gap-3 text-sm text-slate-700">
                  <span aria-hidden className="font-bold text-rose-700">×</span>
                  {t}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      <section>
        <Encabezado eyebrow="Anatomía" titulo="Los cinco movimientos">
          Casi todo pitch efectivo, sin importar el escenario, recorre estos cinco movimientos. Cambia el contenido y el peso de cada uno, pero rara vez el orden.
        </Encabezado>
        <div className="space-y-5">
          {MOVIMIENTOS.map(([idx, titulo, texto, frase]) => (
            <Card key={idx} className="grid gap-4 sm:grid-cols-[9rem_1fr] sm:gap-8">
              <p className="text-sm font-bold tracking-[0.16em] text-brand-600">{idx}</p>
              <div>
                <h3 className="text-lg">{titulo}</h3>
                <p className="mt-2 text-slate-600">{texto}</p>
                <p className="mt-4 border-l-4 border-brand-300 pl-4 text-sm italic text-brand-800">{frase}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <Encabezado eyebrow="Diagnóstico" titulo="Reconoce algunos de los errores más típicos en la construcción de un pitch" />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {ERRORES.map(([t, d]) => (
            <Card key={t}>
              <h3 className="text-base">{t}</h3>
              <p className="mt-2 text-sm text-slate-600">{d}</p>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <Card className="space-y-4 border-brand-200 bg-brand-50 text-sm leading-relaxed text-slate-700">
          <h2 className="text-xl">Tu información</h2>
          <p><strong>Cómo se maneja tu voz.</strong> La grabación, la medición del ritmo y todo el cálculo de las dimensiones ocurren dentro de tu navegador. <strong>Tu audio no se envía a ningún servidor ni se almacena, salvo que, al terminar, tú elijas guardar ese intento</strong> (máximo dos por persona, ver más abajo). Esta página tampoco usa cookies de seguimiento.</p>
          <p><strong>Con una excepción que debes conocer:</strong> la transcripción automática usa el servicio de reconocimiento de voz del navegador. En Chrome y en Edge eso significa que el audio de tu voz se envía a los servidores del proveedor del navegador (Google o Microsoft respectivamente) para convertirlo en texto, igual que ocurre cuando dictas un mensaje en el teléfono. No lo controla esta página.</p>
          <p>Si prefieres que tu voz no salga de tu equipo, usa el botón <strong>«Practicar sin micrófono»</strong>: te cronometramos igual, tú escribes lo que dijiste, y el análisis de estructura, muletillas, concreción y cierre funciona exactamente igual.</p>
          <p><strong>Cómo se maneja tu cámara.</strong> Si eliges «Practicar con cámara», el análisis de encuadre, orientación, postura, movimiento y gestualidad ocurre <strong>entero dentro de tu navegador</strong>: los fotogramas se leen en memoria y se descartan de inmediato; no se toman capturas. <strong>El video solo sale de tu dispositivo si, al terminar, decides guardar el intento</strong>; entonces se guarda junto con tu audio, en tu cuenta, y solo tú puedes verlo. Lo que se guarda siempre, si tienes cuenta, son cinco cifras y dos etiquetas. Puedes apagar la cámara en cualquier momento terminando la ronda.</p>
          <p><strong>Sin cuenta no se guarda nada.</strong> Puedes practicar sin registrarte, y entonces ni tu transcripción ni tu reporte quedan almacenados en ninguna parte: <strong>ni en este navegador, ni en ningún servidor</strong>. Existen solo mientras la pestaña está abierta y desaparecen al cerrarla o recargarla.</p>
          <p><strong>Si creas una cuenta</strong>, con tu correo institucional @unisabana.edu.co, se almacenan en el servidor de la Universidad tu correo, tu facultad, tu programa, la recurrencia de tus accesos, el texto de tus transcripciones y las cifras de tus reportes, para que puedas ver tu progreso entre sesiones y para que TalentHub UniSabana entienda qué programas usan el servicio. Puedes eliminar todo tu historial en cualquier momento desde la sección Reporte.</p>
          <p><strong>Guardar un intento (opcional).</strong> Al terminar un pitch con cuenta, puedes elegir «Guardar este intento»: se almacena la grabación (solo audio, o audio y video si usaste la cámara) en el servidor de la Universidad para que puedas volver a verla y analizarla. <strong>Es tu decisión cada vez, solo tú puedes verla</strong> —ni siquiera el equipo administrador—, salvo la persona a la que tú le des tu código de 6 dígitos (por ejemplo, un docente que revise tu pitch): esa persona ve tus rondas y grabaciones guardadas, y nada de nadie más, hasta que le retires el acceso. Se guardan <strong>máximo 3 intentos por persona</strong>: si ya tienes tres y quieres guardar otro, tú eliges cuál borrar (te avisamos antes de empezar). Puedes borrar cualquier grabación cuando quieras, y se eliminan junto con tu historial.</p>
          <p><strong>Sobre las observaciones con inteligencia artificial.</strong> En el reporte hay un botón que redacta observaciones sobre tu entrega. Las escribe un modelo de inteligencia artificial, no una plantilla: para eso se envían tus cifras, tu transcripción, tu programa académico y el resumen de tus rondas anteriores al proveedor contratado por la Universidad. <strong>La grabación no se envía nunca.</strong> Solo ocurre si presionas el botón, y requiere cuenta. Las observaciones son orientación de práctica, no una evaluación académica ni un concepto oficial de TalentHub UniSabana.</p>
        </Card>
        <div className="mt-10 text-center">
          <Link to="/pitch/prepara" className={botonClase("primary", "lg")}>Armar mi guion →</Link>
        </div>
      </section>
    </div>
  );
}
