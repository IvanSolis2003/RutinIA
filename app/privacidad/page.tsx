import { PaginaLegal, type Seccion } from "../legal/texto";

export const metadata = {
  title: "Privacidad — RutinIA",
};

const SECCIONES: Seccion[] = [
  {
    titulo: "Quien trata tus datos",
    parrafos: [
      "RutinIA es un proyecto de iasmtech. El responsable del tratamiento es Ivan Solis, y puedes escribirle a hola@iasmtech.com por cualquier tema de este aviso.",
      "Este tratamiento se rige por la Ley 19.628 sobre proteccion de la vida privada.",
    ],
  },
  {
    titulo: "Que datos guardamos",
    parrafos: ["Solo lo que tu entregas para que la app pueda armarte una rutina:"],
    puntos: [
      "Tu correo y tu contrasena, que se guarda cifrada y nunca en texto plano.",
      "Tu nombre, edad, altura, peso, nivel y objetivo de entrenamiento.",
      "El equipamiento que declaras tener.",
      "Tus rutinas, las sesiones que registras y las series, repeticiones y pesos de cada una.",
      "Tus fotos de progreso, si decides subirlas.",
      "Tus conversaciones con el asistente.",
    ],
  },
  {
    titulo: "Datos sensibles",
    parrafos: [
      "Tus fotos de progreso y tus medidas corporales son datos sensibles. Solo tu puedes verlos: cada consulta se filtra por tu sesion, y no hay ninguna pantalla que muestre datos de un usuario a otro.",
      "Subir fotos es opcional. La app funciona completa sin ellas.",
    ],
  },
  {
    titulo: "Para que los usamos",
    parrafos: [
      "Para generar tu rutina, ajustar las cargas segun tu progreso, mostrarte tu historial y responderte en el asistente. Para nada mas.",
      "No vendemos tus datos, no los cedemos a terceros con fines comerciales y no hacemos publicidad con ellos.",
    ],
  },
  {
    titulo: "Con quien se comparten",
    parrafos: [
      "La app se apoya en cuatro servicios externos, cada uno con una funcion concreta:",
    ],
    puntos: [
      "Neon (base de datos, servidores en Sao Paulo): guarda todo lo anterior salvo las fotos.",
      "Cloudinary: almacena las fotos de progreso que subas.",
      "Resend: envia los correos de confirmacion y de recuperacion de contrasena.",
      "Google Gemini: recibe tus preguntas al asistente junto con tu edad, altura, peso, nivel, objetivo, equipamiento y rutina actual, para poder responderte con tu contexto. No le enviamos tu correo ni tu nombre, ni tus fotos de progreso.",
    ],
  },
  {
    titulo: "Las fotos de equipamiento",
    parrafos: [
      "Si usas la opcion de reconocer un implemento por foto, esa imagen se envia a Google Gemini para identificarlo y no se guarda en ningun lado: ni en nuestra base ni en Cloudinary. Se usa para esa consulta y se descarta.",
    ],
  },
  {
    titulo: "Cuanto tiempo los guardamos",
    parrafos: [
      "Mientras tengas la cuenta abierta. Cuando la eliminas, se borra todo: tus datos, tu equipamiento, tus rutinas, tu historial, tus fotos y tus conversaciones. El borrado es inmediato y no se puede deshacer.",
    ],
  },
  {
    titulo: "Tus derechos",
    parrafos: [
      "Puedes ejercerlos tu mismo desde la app, sin pedirle permiso a nadie:",
    ],
    puntos: [
      "Ver y corregir tus datos: en Mi perfil.",
      "Borrar tu entrenamiento sin perder la cuenta: en Mi perfil, boton Reiniciar.",
      "Borrar la conversacion con el asistente: en Mi perfil.",
      "Eliminar tu cuenta y todo lo asociado: en Mi perfil, boton Eliminar mi cuenta.",
      "Si algo de esto no te funciona, escribe a hola@iasmtech.com.",
    ],
  },
  {
    titulo: "Seguridad",
    parrafos: [
      "Las contrasenas se guardan con scrypt y sal unica por usuario. La sesion viaja en una cookie httpOnly y el servidor guarda solo su huella, no el valor. La entrada, el registro y la recuperacion tienen limite de intentos.",
      "Ningun sistema es infalible. Si detectamos un incidente que afecte tus datos, te avisamos al correo de tu cuenta.",
    ],
  },
  {
    titulo: "Cambios",
    parrafos: [
      "Si cambia algo relevante de este aviso, actualizamos la fecha de arriba y te avisamos por correo antes de que aplique.",
    ],
  },
];

export default function PrivacidadPage() {
  return (
    <PaginaLegal
      titulo="Aviso de privacidad"
      bajada="Que datos guarda RutinIA, para que, con quien se comparten y como los borras."
      actualizado="27 de agosto de 2026"
      secciones={SECCIONES}
    />
  );
}
