export type RespuestaArmada = {
  pregunta: string;
  respuesta: string;
};

export const RESPUESTAS_ARMADAS: RespuestaArmada[] = [
  {
    pregunta: "¿Como ajusto el peso?",
    respuesta:
      "No lo ajustas a mano: RutinIA lo hace por ti. Cuando registras una sesion y completaste todas las series con las repeticiones del objetivo, la proxima vez te sube 2,5 kg. Si el ejercicio es a peso corporal, te sube una repeticion. Si no llegaste al objetivo, se queda igual hasta que lo logres.",
  },
  {
    pregunta: "¿Que hago si me duele algo?",
    respuesta:
      "Para el ejercicio que te duele y no lo fuerces. Un dolor articular agudo, punzante o que sigue despues de entrenar no es normal y necesita que lo vea un profesional de la salud. Distinto es la molestia muscular difusa uno o dos dias despues, que si es esperable. Ante la duda, consulta antes de seguir.",
  },
  {
    pregunta: "¿Que significa que un ejercicio este estancado?",
    respuesta:
      "Que llevas tres sesiones seguidas sin mejorar la carga en ese ejercicio. Es normal y le pasa a todo el mundo. En la pantalla del dia tienes el boton 'Descargar 10%': baja el peso objetivo y vuelves a subir desde ahi, que suele romper el bloqueo. Si no resulta, cambia ese ejercicio por otro del mismo grupo muscular.",
  },
  {
    pregunta: "¿Cuantos dias por semana deberia entrenar?",
    respuesta:
      "Tu rutina ya viene armada segun tu nivel: 3 dias si eres principiante, 4 si eres intermedio y 5 si eres avanzado. Estan repartidos con descanso entre medio a proposito. Entrenar mas dias no acelera los resultados si no descansas; el musculo crece en la recuperacion, no en la sesion.",
  },
  {
    pregunta: "¿Cuanto descanso entre series?",
    respuesta:
      "Depende de tu objetivo. Para fuerza, de 2 a 3 minutos, porque necesitas recuperarte del todo. Para hipertrofia, entre 60 y 90 segundos. Para perdida de grasa o resistencia, de 30 a 60 segundos para mantener el ritmo alto. Si la ultima serie te queda muy corta, estas descansando poco.",
  },
  {
    pregunta: "¿Puedo cambiar un ejercicio que no me gusta?",
    respuesta:
      "Si. Usa el boton 'Volver a generar' en tu rutina y se arma una nueva combinacion con el mismo equipamiento que declaraste. Si un ejercicio puntual no te acomoda, tambien puedes reemplazarlo por otro del mismo grupo muscular y registrar ese en su lugar.",
  },
  {
    pregunta: "¿Cada cuanto me saco las fotos de progreso?",
    respuesta:
      "Cada 30 dias, y la app te lo recuerda sola. Mas seguido que eso no sirve: los cambios corporales no se notan semana a semana y solo te frustras. Sacatelas siempre con la misma luz, la misma ropa y a la misma distancia, o la comparacion no vale.",
  },
  {
    pregunta: "¿Necesito equipamiento para entrenar?",
    respuesta:
      "No. El catalogo tiene 238 ejercicios que se hacen solo con tu peso corporal, y cubren los seis grupos musculares. Si marcaste unicamente 'peso corporal' en el onboarding, tu rutina se arma con esos. Si mas adelante consigues mancuernas o una banda, actualiza tu equipamiento y genera de nuevo.",
  },
  {
    pregunta: "¿Que hago si me salte una semana?",
    respuesta:
      "Retomar donde quedaste, sin castigarte con sesiones dobles. Si estuviste mas de dos semanas parado, baja el peso un 10% la primera semana para volver a entrar en ritmo sin lesionarte. La constancia a lo largo de meses importa mucho mas que una semana perdida.",
  },
  {
    pregunta: "¿Por que mi rutina no tiene ejercicios de cardio?",
    respuesta:
      "Porque RutinIA arma trabajo de fuerza. El catalogo deja fuera la categoria de cardio a proposito, para que las series y repeticiones tengan sentido. Si tu objetivo es perder grasa, la rutina ya viene con mas repeticiones y menos descanso; puedes sumar caminata o bici por tu cuenta los dias libres.",
  },
];
