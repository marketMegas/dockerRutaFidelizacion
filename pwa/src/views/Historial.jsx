import { useEffect, useMemo, useState } from 'react'
import { api, fmtFecha } from '../api.js'

const ETIQUETA = {
  acumulacion: 'Puntos ganados',
  canje: 'Canje',
  reverso: 'Ajuste',
  ajuste: 'Ajuste',
}

const ICONO = {
  acumulacion: '+',
  canje: '↗',
  reverso: '•',
  ajuste: '•',
}

function fechaCorta(iso) {
  if (!iso) return '-'
  const d = new Date(iso.endsWith('Z') || iso.includes('+') ? iso : `${iso}Z`)
  return d.toLocaleDateString('es-CO', { day: '2-digit', month: 'short' })
}

export default function Historial() {
  const [movs, setMovs] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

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

  const resumen = useMemo(() => {
    const ganados = movs.filter((m) => m.cantidad > 0).reduce((a, m) => a + m.cantidad, 0)
    const canjeados = movs.filter((m) => m.cantidad < 0).reduce((a, m) => a + Math.abs(m.cantidad), 0)
    const totalFlujo = ganados + canjeados || 1
    return {
      ganados,
      canjeados,
      total: movs.length,
      neto: ganados - canjeados,
      pctGanados: Math.round((ganados / totalFlujo) * 100),
      pctCanjeados: Math.round((canjeados / totalFlujo) * 100),
    }
  }, [movs])

  const actividad = useMemo(() => {
    return [...movs]
      .slice(0, 8)
      .reverse()
      .map((m) => {
        const valor = Math.abs(m.cantidad)
        return { ...m, valor, esPositivo: m.cantidad > 0 }
      })
  }, [movs])

  const maxValor = Math.max(1, ...actividad.map((m) => m.valor))

  return (
    <div className="historial">
      <header className="cabecera-seccion">
        <span className="seccion-eyebrow">Movimientos</span>
        <h2>Historial</h2>
        <p className="muted">Visualiza cómo se mueven tus puntos en el tiempo.</p>
      </header>

      {error && (
        <p className="error" role="alert">
          {error}
          <button type="button" className="error-accion" onClick={cargar}>
            Reintentar
          </button>
        </p>
      )}

      <section className="historial-dashboard" aria-label="Resumen gráfico de historial">
        <article className="historial-card historial-balance">
          <p className="historial-card-k">Balance neto</p>
          <p className="historial-balance-v">
            {resumen.neto > 0 ? '+' : ''}
            {resumen.neto}
            <span>pts</span>
          </p>
          <div className="historial-balance-bar" aria-hidden="true">
            <span className="pos" style={{ width: `${resumen.pctGanados}%` }} />
            <span className="neg" style={{ width: `${resumen.pctCanjeados}%` }} />
          </div>
          <div className="historial-balance-leg">
            <span><i className="dot pos" />Ganados {resumen.ganados}</span>
            <span><i className="dot neg" />Canjeados {resumen.canjeados}</span>
          </div>
        </article>

        <article className="historial-card">
          <p className="historial-card-k">Actividad reciente</p>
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

        <article className="historial-card historial-mini-kpis">
          <div className="historial-mini-kpi">
            <span className="historial-card-k">Movimientos</span>
            <strong>{resumen.total}</strong>
          </div>
          <div className="historial-mini-kpi">
            <span className="historial-card-k">Ganados</span>
            <strong className="txt-pos">+{resumen.ganados}</strong>
          </div>
          <div className="historial-mini-kpi">
            <span className="historial-card-k">Canjeados</span>
            <strong className="txt-neg">-{resumen.canjeados}</strong>
          </div>
        </article>
      </section>

      <section className="panel panel-lectura historial-panel">
        <div className="datos-panel-head">
          <h3>Detalle de movimientos</h3>
          <span className="datos-badge">{resumen.total}</span>
        </div>

        {cargando ? (
          <ul className="historial-lista esqueleto" aria-busy="true" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="historial-item">
                <span className="esq-linea esq-titulo" />
                <span className="esq-linea" />
                <span className="esq-linea" />
                <span className="esq-linea" />
              </li>
            ))}
          </ul>
        ) : movs.length === 0 ? (
          <p className="muted historial-vacio">Todavía no tienes movimientos.</p>
        ) : (
          <ul className="historial-lista" aria-busy="false">
            {movs.map((m) => {
              const tipo = ETIQUETA[m.tipo] || m.tipo
              const detalle = m.motivo || m.referencia || 'Sin detalle'
              const esPositivo = m.cantidad > 0
              return (
                <li key={m.id} className={`historial-item ${esPositivo ? 'es-pos' : 'es-neg'}`}>
                  <div className="historial-tipo">
                    <span className="historial-icono" aria-hidden="true">{ICONO[m.tipo] || '•'}</span>
                    <div>
                      <strong>{tipo}</strong>
                      <span className="historial-movil-fecha">{fmtFecha(m.created_at)}</span>
                    </div>
                  </div>
                  <p className="historial-detalle">{detalle}</p>
                  <span className="historial-fecha">{fmtFecha(m.created_at)}</span>
                  <span className={`delta historial-delta ${esPositivo ? 'pos' : 'neg'}`}>
                    {esPositivo ? '+' : ''}
                    {m.cantidad}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
