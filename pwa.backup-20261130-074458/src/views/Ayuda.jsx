const PREGUNTAS = [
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

export default function Ayuda() {
  return (
    <div>
      <header className="cabecera-seccion">
        <span className="seccion-eyebrow">Soporte</span>
        <h2>Ayuda</h2>
        <p className="muted">Respuestas rápidas a las dudas más comunes del programa.</p>
      </header>

      <dl className="faq">
        {PREGUNTAS.map((p) => (
          <div key={p.q} className="faq-item">
            <dt>{p.q}</dt>
            <dd>{p.a}</dd>
          </div>
        ))}
      </dl>

      <header className="cabecera-seccion">
        <span className="seccion-eyebrow">Atención</span>
        <h2>Contacto</h2>
      </header>
      <ul className="lista">
        <li>
          <div className="lista-info">
            <strong>Atención en la estación</strong>
            <span className="muted contacto-atencion">Consulta al personal de la estación de servicio para inscribirte de manera fácil y rápida.</span>
          </div>
        </li>
      </ul>
    </div>
  )
}
