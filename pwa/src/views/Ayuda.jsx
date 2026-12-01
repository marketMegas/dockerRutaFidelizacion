import { PREGUNTAS } from '../ayuda.js'

export default function Ayuda() {
  return (
    <div className="vista-ayuda">
      <section className="panel ayuda-hero">
        <span className="seccion-eyebrow">Centro de Ayuda</span>
        <h2 className="ayuda-titulo">¿Necesitas apoyo con el programa G-MAX?</h2>
        <p className="muted ayuda-subtitulo">Encuentra respuestas rápidas sobre puntos, niveles, recompensas y códigos.</p>
      </section>

      <section className="panel ayuda-faq-panel">
        <header className="cabecera-seccion">
          <span className="seccion-eyebrow">Preguntas frecuentes</span>
          <h2>Ayuda</h2>
        </header>
        <dl className="faq">
          {PREGUNTAS.map((p) => (
            <div key={p.q} className="faq-item">
              <dt>{p.q}</dt>
              <dd>{p.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="panel ayuda-contacto-panel">
        <header className="cabecera-seccion">
          <span className="seccion-eyebrow">Atención</span>
          <h2>Contacto</h2>
        </header>
        <ul className="lista ayuda-contacto-lista">
          <li>
            <div className="lista-info">
              <strong>Atención en la estación</strong>
              <span className="muted contacto-atencion">Consulta al personal de la estación de servicio para inscribirte de manera fácil y rápida.</span>
            </div>
          </li>
        </ul>
      </section>
    </div>
  )
}
