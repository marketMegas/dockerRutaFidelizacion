import { fmtLitros, fmtPuntos } from '../api.js'

const PRINCIPAL = [
  { key: 'inicio', label: 'Inicio', dupNavbar: true },
  { key: 'recompensas', label: 'Recompensas', dupNavbar: true },
  { key: 'historial', label: 'Historial' },
  { key: 'datos', label: 'Mis datos' },
]

const SECUNDARIO = [
  { key: 'funcionamiento', label: 'Cómo funciona' },
  { key: 'ayuda', label: 'Ayuda' },
]

const VISTAS_CON_PUNTOS = ['recompensas', 'historial', 'datos', 'funcionamiento', 'ayuda']

function fmtMult(valor) {
  return (Number(valor) || 1).toLocaleString('es-CO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function iniciales(nombre) {
  const partes = (nombre || 'Cliente').trim().split(/\s+/).filter(Boolean)
  return (partes.slice(0, 2).map((parte) => parte[0]).join('') || 'GM').toUpperCase()
}

export default function Sidebar({ cliente, vista, onNavegar, onSalir }) {
  const placas = cliente?.placas?.length ? cliente.placas : cliente?.placa ? [cliente.placa] : []
  const mostrarPuntos = VISTAS_CON_PUNTOS.includes(vista)
  const nivel = cliente?.nivel
  const multiplicador = Number(cliente?.multiplicador) || 1
  const consumoMes = Number(cliente?.consumo_mes) || 0

  function item(n) {
    const clases = [n.key === vista ? 'activo' : '', n.dupNavbar ? 'sidebar-nav-dup' : '']
      .filter(Boolean)
      .join(' ')
    return (
      <button
        key={n.key}
        type="button"
        className={clases}
        aria-current={n.key === vista ? 'page' : undefined}
        onClick={() => onNavegar(n.key)}
      >
        {n.label}
      </button>
    )
  }

  return (
    <aside className="sidebar" aria-label="Mi cuenta">
      <div className="sidebar-cuenta">
        <div className="sidebar-id">
          <span className="sidebar-eyebrow">Club G-MAX</span>
          <div className="sidebar-id-fila">
            <span className="sidebar-avatar" aria-hidden="true">{iniciales(cliente?.nombre)}</span>
            <div className="sidebar-id-texto">
              <span className="sidebar-saludo">Hola</span>
              <strong className="sidebar-nombre">{cliente?.nombre || 'Cliente'}</strong>
            </div>
          </div>
          <dl className="sidebar-datos">
            <div className="sidebar-dato">
              <dt>Celular</dt>
              <dd>{cliente?.telefono || '-'}</dd>
            </div>
          </dl>
          <dl className="sidebar-metricas" aria-label="Resumen del mes">
            <div className="sidebar-metrica">
              <dt>Nivel actual</dt>
              <dd>{nivel?.nombre || '-'}</dd>
            </div>
            <div className="sidebar-metrica">
              <dt>Multiplicador</dt>
              <dd>x{fmtMult(multiplicador)}</dd>
            </div>
            <div className="sidebar-metrica">
              <dt>Consumo del mes</dt>
              <dd>{fmtLitros(consumoMes)} L</dd>
            </div>
          </dl>
        </div>
      </div>

      {mostrarPuntos && (
        <div className="sidebar-puntos">
          <span className="sidebar-puntos-label">Tus puntos</span>
          <span className="sidebar-puntos-v">{fmtPuntos(cliente?.puntos)}</span>
          <span className="sidebar-puntos-t">disponibles para canjear</span>
        </div>
      )}

      {placas.length > 0 && (
        <div className="sidebar-placas">
          <span className="sidebar-placas-label">Mis placas</span>
          <div className="sidebar-placas-lista">
            {placas.map((p) => (
              <span key={p} className="placa-chip">
                {p}
              </span>
            ))}
          </div>
        </div>
      )}

      <nav className="sidebar-nav" aria-label="Secciones de la cuenta">
        {PRINCIPAL.map(item)}
      </nav>

      <nav className="sidebar-nav sidebar-nav--sec" aria-label="Más información">
        {SECUNDARIO.map(item)}
      </nav>

      <button type="button" className="sidebar-salir" onClick={onSalir}>
        Cerrar sesión
      </button>
    </aside>
  )
}
