import { useEffect, useMemo, useState } from 'react'
import { api, fmtFecha } from '../api.js'

const ETIQUETA = {
  acumulacion: 'Puntos ganados',
  canje: 'Canje',
  reverso: 'Ajuste',
  ajuste: 'Ajuste',
}

const FILTROS = [
  { key: 'todos', label: 'Todos' },
  { key: 'ganados', label: 'Ganados' },
  { key: 'canjes', label: 'Canjes' },
]

function parseFecha(iso) {
  if (!iso) return null
  const d = new Date(iso.endsWith('Z') || iso.includes('+') ? iso : `${iso}Z`)
  return Number.isNaN(d.getTime()) ? null : d
}

function fechaCorta(iso) {
  const d = parseFecha(iso)
  if (!d) return '-'
  return d.toLocaleDateString('es-CO', { day: '2-digit', month: 'short' })
}

function partesFecha(iso) {
  const d = parseFecha(iso)
  if (!d) return { dia: '—', hora: '' }
  return {
    dia: d.toLocaleDateString('es-CO', { day: '2-digit' }),
    hora: d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
  }
}

function etiquetaMes(fecha) {
  const texto = fecha.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

function Icono({ tipo }) {
  if (tipo === 'acumulacion') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 4v10" />
        <path d="m7 9 5 5 5-5" />
        <path d="M5 19h14" />
      </svg>
    )
  }
  if (tipo === 'canje') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 12v8H4v-8" />
        <path d="M2 7h20v5H2z" />
        <path d="M12 7v13" />
        <path d="M12 7H8.5A2.5 2.5 0 1 1 11 3.5c0 1.5 1 3.5 1 3.5Z" />
        <path d="M12 7h3.5A2.5 2.5 0 1 0 13 3.5c0 1.5-1 3.5-1 3.5Z" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 6h16M4 12h16M4 18h16" />
      <circle cx="9" cy="6" r="2" />
      <circle cx="15" cy="12" r="2" />
      <circle cx="9" cy="18" r="2" />
    </svg>
  )
}

export default function Historial() {
  const [movs, setMovs] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [filtro, setFiltro] = useState('todos')

  function cargar() {
    setError('')
    setCargando(true)
    api('/clientes/me/movimientos')
      .then(setMovs)
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargar()
  }, [])

  const movimientos = useMemo(() => {
    return [...movs].sort((a, b) => {
      const fechaA = parseFecha(a.created_at)?.getTime() ?? 0
      const fechaB = parseFecha(b.created_at)?.getTime() ?? 0
      return fechaB - fechaA
    })
  }, [movs])

  const resumen = useMemo(() => {
    let ganados = 0
    let canjeados = 0
    let nGanados = 0
    let nCanjes = 0

    for (const m of movimientos) {
      if (m.cantidad > 0) {
        ganados += m.cantidad
        nGanados += 1
      } else if (m.cantidad < 0) {
        canjeados += Math.abs(m.cantidad)
        nCanjes += 1
      }
    }

    const totalFlujo = ganados + canjeados || 1
    return {
      ganados,
      canjeados,
      nGanados,
      nCanjes,
      total: movimientos.length,
      neto: ganados - canjeados,
      pctGanados: Math.round((ganados / totalFlujo) * 100),
      pctCanjeados: Math.round((canjeados / totalFlujo) * 100),
    }
  }, [movimientos])

  const actividad = useMemo(() => {
    return movimientos
      .slice(0, 8)
      .reverse()
      .map((m) => {
        const valor = Math.abs(m.cantidad)
        return { ...m, valor, esPositivo: m.cantidad > 0 }
      })
  }, [movimientos])

  const maxValor = Math.max(1, ...actividad.map((m) => m.valor))

  const filtrados = useMemo(() => {
    if (filtro === 'ganados') return movimientos.filter((m) => m.cantidad > 0)
    if (filtro === 'canjes') return movimientos.filter((m) => m.cantidad < 0)
    return movimientos
  }, [movimientos, filtro])

  const grupos = useMemo(() => {
    const mapa = new Map()

    for (const m of filtrados) {
      const fecha = parseFecha(m.created_at)
      const key = fecha
        ? `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`
        : 'sin-fecha'

      if (!mapa.has(key)) {
        mapa.set(key, {
          key,
          etiqueta: fecha ? etiquetaMes(fecha) : 'Sin fecha',
          items: [],
        })
      }

      mapa.get(key).items.push(m)
    }

    return [...mapa.values()]
  }, [filtrados])

  const conteoFiltro = (key) => {
    if (key === 'ganados') return resumen.nGanados
    if (key === 'canjes') return resumen.nCanjes
    return resumen.total
  }

  return (
    <div className="historial">
      <header className="cabecera-seccion">
        <span className="seccion-eyebrow">Movimientos</span>
        <h2>Historial</h2>
        <p className="muted">Tu extracto de puntos, movimiento por movimiento.</p>
      </header>

      {error && (
        <p className="error" role="alert">
          {error}
          <button type="button" className="error-accion" onClick={cargar}>
            Reintentar
          </button>
        </p>
      )}

      <section className="historial-dashboard" aria-label="Resumen de movimientos">
        <article className="historial-card historial-actividad">
          <div className="historial-card-head">
            <div>
              <p className="historial-card-k">Actividad reciente</p>
              <p className="historial-card-sub">
                {actividad.length > 0 ? `Últimos ${actividad.length} movimientos` : 'Sin movimientos'}
              </p>
            </div>
            <div className="historial-leyenda" aria-hidden="true">
              <span><i className="dot pos" />Ganados</span>
              <span><i className="dot neg" />Canjes</span>
            </div>
          </div>

          <div className="historial-bars" role="img" aria-label="Barras de movimientos recientes">
            {actividad.length === 0 ? (
              <p className="muted historial-bars-vacio">Sin actividad</p>
            ) : (
              actividad.map((m) => (
                <div key={m.id} className="historial-bar-col">
                  <span className="historial-bar-val">{m.esPositivo ? '+' : '-'}{m.valor}</span>
                  <div className="historial-bar-track">
                    <span
                      className={`historial-bar ${m.esPositivo ? 'pos' : 'neg'}`}
                      style={{ height: `${Math.max(12, (m.valor / maxValor) * 100)}%` }}
                      title={`${ETIQUETA[m.tipo] || m.tipo}: ${m.cantidad > 0 ? '+' : ''}${m.cantidad}`}
                    />
                  </div>
                  <span className="historial-bar-fecha">{fechaCorta(m.created_at)}</span>
                </div>
              ))
            )}
          </div>
        </article>

        <article className="historial-card historial-balance">
          <div className="historial-card-head">
            <div>
              <p className="historial-card-k">Balance neto</p>
              <p className="historial-card-sub">Puntos ganados menos canjeados</p>
            </div>
            <span className="historial-pill">{resumen.total === 1 ? '1 movimiento' : `${resumen.total} movimientos`}</span>
          </div>

          <div className="historial-balance-main">
            <div className="historial-flujo">
              <div className="historial-balance-bar" aria-hidden="true">
                <span className="pos" style={{ width: `${resumen.pctGanados}%` }} />
                <span className="neg" style={{ width: `${resumen.pctCanjeados}%` }} />
              </div>
              <div className="historial-balance-leg">
                <span><i className="dot pos" />Ganados <strong>+{resumen.ganados}</strong><small>{resumen.pctGanados}%</small></span>
                <span><i className="dot neg" />Canjeados <strong>-{resumen.canjeados}</strong><small>{resumen.pctCanjeados}%</small></span>
              </div>
            </div>
            <p className="historial-balance-v">
              {resumen.neto > 0 ? '+' : ''}
              {resumen.neto}
              <span>pts</span>
            </p>
          </div>

          <dl className="historial-stats">
            <div className="historial-stat">
              <dt>Movimientos</dt>
              <dd>{resumen.total}</dd>
            </div>
            <div className="historial-stat">
              <dt>Ganados</dt>
              <dd className="txt-pos">+{resumen.ganados}</dd>
            </div>
            <div className="historial-stat">
              <dt>Canjeados</dt>
              <dd className="txt-neg">-{resumen.canjeados}</dd>
            </div>
          </dl>
        </article>
      </section>

      <section className="panel panel-lectura historial-panel">
        <div className="datos-panel-head historial-panel-head">
          <div>
            <h3>Detalle de movimientos</h3>
            <p className="historial-panel-sub">Filtra y revisa cada cambio en tu saldo.</p>
          </div>
        </div>

        <div className="historial-filtros" role="group" aria-label="Filtrar movimientos">
          {FILTROS.map((f) => (
            <button
              key={f.key}
              type="button"
              className={`historial-filtro${filtro === f.key ? ' activo' : ''}`}
              aria-pressed={filtro === f.key}
              onClick={() => setFiltro(f.key)}
            >
              {f.label}
              <span>{conteoFiltro(f.key)}</span>
            </button>
          ))}
        </div>

        {cargando ? (
          <ul className="historial-lista esqueleto" aria-busy="true" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="historial-item historial-item--esqueleto">
                <span className="esq-linea historial-esq-fecha" />
                <span className="esq-linea historial-esq-tipo" />
                <span className="esq-linea historial-esq-detalle" />
                <span className="esq-linea historial-esq-delta" />
              </li>
            ))}
          </ul>
        ) : movs.length === 0 ? (
          <p className="muted historial-vacio">Todavía no tienes movimientos.</p>
        ) : filtrados.length === 0 ? (
          <div className="historial-vacio historial-vacio--filtro">
            <p>No hay movimientos en este filtro.</p>
            <button type="button" className="historial-vacio-accion" onClick={() => setFiltro('todos')}>
              Ver todos
            </button>
          </div>
        ) : (
          <div className="historial-grupos">
            {grupos.map((grupo) => (
              <section key={grupo.key} className="historial-grupo" aria-labelledby={`historial-grupo-${grupo.key}`}>
                <div className="historial-grupo-head">
                  <h4 id={`historial-grupo-${grupo.key}`}>{grupo.etiqueta}</h4>
                  <span>{grupo.items.length} mov.</span>
                </div>
                <ul className="historial-lista" aria-busy="false">
                  {grupo.items.map((m) => {
                    const tipo = ETIQUETA[m.tipo] || m.tipo
                    const detalle = m.motivo || m.referencia || 'Sin detalle'
                    const esPositivo = m.cantidad > 0
                    const esNegativo = m.cantidad < 0
                    const fecha = partesFecha(m.created_at)
                    return (
                      <li key={m.id} className={`historial-item ${esPositivo ? 'es-pos' : esNegativo ? 'es-neg' : 'es-neutral'}`}>
                        <time className="historial-fecha-bloque" dateTime={m.created_at || undefined} title={fmtFecha(m.created_at)} aria-label={fmtFecha(m.created_at)}>
                          <strong>{fecha.dia}</strong>
                          <span>{fecha.hora}</span>
                        </time>
                        <div className="historial-tipo">
                          <span className="historial-icono" aria-hidden="true"><Icono tipo={m.tipo} /></span>
                          <div>
                            <strong>{tipo}</strong>
                            <span className="historial-movil-fecha">{fmtFecha(m.created_at)}</span>
                          </div>
                        </div>
                        <p className="historial-detalle">{detalle}</p>
                        <span className={`delta historial-delta ${esPositivo ? 'pos' : 'neg'}`}>
                          {esPositivo ? '+' : ''}
                          {m.cantidad}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
