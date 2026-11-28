import { PREGUNTAS } from '../ayuda.js'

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
