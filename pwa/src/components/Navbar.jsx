import { fmtPuntos } from '../api.js'

const SECCIONES = [
  { key: 'inicio', label: 'Inicio' },
  { key: 'funcionamiento', label: 'Cómo funciona', ocultarMovil: true },
  { key: 'recompensas', label: 'Recompensas' },
  { key: 'ayuda', label: 'Ayuda', ocultarMovil: true },
]

export default function Navbar({ vista, onNavegar, logueado, puntos, onSesion }) {
  return (
    <header className="navbar">
      <div className="navbar-fila">
        <div className="navbar-logo">
          <span className="navbar-marca navbar-marca--logo">
            <img
              src="/logo.png"
              alt="Programa de Fidelización puntos G-MAX"
              width="500"
              height="176"
            />
          </span>
        </div>

        <div className="navbar-acciones">
          {logueado && (
            <div className="saldo-mini" aria-label="Puntos disponibles">
              <span className="saldo-mini-v">{puntos == null ? '-' : fmtPuntos(puntos)}</span>
              <span className="saldo-mini-t">puntos disponibles</span>
            </div>
          )}
          {!logueado && (
            <button type="button" className="sesion primario" onClick={onSesion}>
              Iniciar sesión
            </button>
          )}
        </div>
      </div>

      <nav className="navbar-tabs" aria-label="Secciones">
        {SECCIONES.map((s) => (
          <button
            key={s.key}
            type="button"
            className={`${s.key === vista ? 'activo' : ''}${s.ocultarMovil ? ' tab-solo-desktop' : ''}`.trim()}
            aria-current={s.key === vista ? 'page' : undefined}
            onClick={() => onNavegar(s.key)}
          >
            {s.label}
          </button>
        ))}
      </nav>
    </header>
  )
}
