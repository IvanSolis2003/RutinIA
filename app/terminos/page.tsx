import { PaginaLegal, type Seccion } from "../legal/texto";

export const metadata = {
  title: "Terminos de uso — RutinIA",
};

const SECCIONES: Seccion[] = [
  {
    titulo: "Que es RutinIA",
    parrafos: [
      "Una app que arma rutinas de entrenamiento a partir de tu objetivo y del equipamiento que declares tener, y te deja registrar tus sesiones y tu progreso.",
      "Es un proyecto de iasmtech en desarrollo. Puede tener errores, y funciones que cambien o desaparezcan de una version a otra.",
    ],
  },
  {
    titulo: "Esto no es asesoria medica",
    parrafos: [
      "Las rutinas las genera un programa a partir de reglas, y el asistente responde con un modelo de lenguaje. Ninguno de los dos es un entrenador ni un profesional de la salud, y ninguno te conoce mas alla de lo que escribiste en tu perfil.",
      "Antes de empezar un plan de entrenamiento, consulta a un medico, sobre todo si tienes una lesion, una condicion cardiaca o respiratoria, si estas embarazada o si llevas mucho tiempo sin entrenar.",
      "Si algo te duele, para. Entrenas bajo tu propia responsabilidad.",
    ],
  },
  {
    titulo: "Tu cuenta",
    parrafos: [
      "Necesitas un correo real: te enviamos un enlace para confirmarlo, y despues un administrador habilita la cuenta a mano. Mientras eso no pase, no puedes entrar.",
      "Eres responsable de tu contrasena y de lo que se haga desde tu cuenta. Si crees que alguien mas entro, cambia la contrasena desde Olvide mi contrasena: eso cierra todas las sesiones abiertas.",
      "Una cuenta es para una persona. No la compartas.",
    ],
  },
  {
    titulo: "Que no puedes hacer",
    parrafos: ["Cosas razonables de esperar:"],
    puntos: [
      "Intentar entrar a la cuenta o a los datos de otra persona.",
      "Subir fotos de terceros sin su permiso, o contenido ilegal.",
      "Automatizar peticiones para saturar la app o agotar sus cuotas.",
      "Revender o redistribuir el contenido de la app como si fuera tuyo.",
    ],
  },
  {
    titulo: "El asistente tiene cupo",
    parrafos: [
      "El asistente usa el plan gratuito de Google Gemini, que tiene un tope diario. Al agotarse, el chat queda deshabilitado hasta el dia siguiente y te mostramos respuestas ya preparadas para las dudas mas comunes. No es una falla.",
    ],
  },
  {
    titulo: "Suspension y cierre",
    parrafos: [
      "Podemos quitarle el acceso o eliminar la cuenta a quien incumpla estos terminos. Tu puedes eliminar la tuya cuando quieras desde Mi perfil, sin dar explicaciones.",
      "Al ser un proyecto en desarrollo, tambien podriamos discontinuar el servicio. Si eso pasa, avisamos por correo con tiempo para que descargues lo que quieras conservar.",
    ],
  },
  {
    titulo: "Responsabilidad",
    parrafos: [
      "La app se entrega tal como esta, sin garantia de estar siempre disponible ni libre de errores. No respondemos por lesiones, por perdida de datos ni por decisiones que tomes a partir de lo que la app te sugiera.",
      "Nada de esto limita los derechos que la ley chilena te reconoce como consumidor.",
    ],
  },
  {
    titulo: "Ley aplicable",
    parrafos: [
      "Se aplica la ley chilena. Cualquier controversia se ve en los tribunales de Talca, Region del Maule.",
    ],
  },
  {
    titulo: "Contacto",
    parrafos: ["Dudas, reclamos o sugerencias: hola@iasmtech.com."],
  },
];

export default function TerminosPage() {
  return (
    <PaginaLegal
      titulo="Terminos de uso"
      bajada="Las reglas para usar RutinIA, y lo que la app no es."
      actualizado="27 de agosto de 2026"
      secciones={SECCIONES}
    />
  );
}
