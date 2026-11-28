export const PREGUNTAS = [
  {
    q: 'Cómo entro si ya estoy registrado?',
    a: 'Escribe la placa de tu vehículo (3 letras y 3 números, ej. ABC123) y te enviaremos un código de 6 dígitos al celular registrado.',
  },
  {
    q: 'No me llega el código',
    a: 'Verifica que el celular sea el número con el cual te registraste y sea el correcto.',
  },
  {
    q: 'Qué es el nivel y cómo funciona?',
    a: 'Es el multiplicador de puntos según los litros que cargas en el mes: Arranque ×1, Plata ×1,25, Oro ×1,5 y Diamante ×2. Se calcula con los litros del mes en curso y del mes anterior, y cuenta el mayor de los dos.',
  },
  {
    q: 'Por qué bajó mi nivel?',
    a: 'El nivel se recalcula cada mes con los litros cargados. Si el mes anterior no alcanzaste el mínimo del nivel y este mes tampoco lo cruzas, vuelves al nivel que corresponde a tu consumo.',
  },
  {
    q: 'Cómo canjeo una recompensa?',
    a: 'En Recompensas elige un premio que alcance con tus puntos y toca Canjear. Recibirás un código al instante: guárdalo o envíalo por WhatsApp y muéstralo en los comercios aliados.',
  },
  {
    q: 'Dónde veo mi código?',
    a: 'Al canjear aparece en pantalla y queda guardado en Recompensas, en Mis códigos. Puedes copiarlo o compartirlo cuando quieras.',
  },
  {
    q: 'Cambié de vehículo o de placa',
    a: 'Ingresa con la nueva placa y registra tu mismo celular para conservar tus puntos en la misma cuenta.',
  },
  {
    q: 'No veo mis puntos',
    a: 'Puede tardar unos segundos después de cada carga. En Inicio usa Actualizar saldo para consultarlos de nuevo.',
  },
]

export function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
}

export function responderFAQ(texto) {
  const busqueda = normalizar(texto)
  if (!busqueda) return null

  const exacta = PREGUNTAS.find((p) => normalizar(p.q) === busqueda)
  if (exacta) return exacta.a

  const palabras = busqueda.split(/\s+/).filter((p) => p.length > 2)
  let mejor = null
  let mejorPuntaje = 0

  for (const p of PREGUNTAS) {
    const pregunta = normalizar(p.q)
    const puntaje = palabras.reduce((total, palabra) => total + (pregunta.includes(palabra) ? 1 : 0), 0)
    if (puntaje > mejorPuntaje) {
      mejor = p
      mejorPuntaje = puntaje
    }
  }

  return mejorPuntaje > 0 ? mejor.a : null
}
