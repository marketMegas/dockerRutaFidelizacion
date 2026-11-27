import { useEffect, useState } from 'react'
import { api, fmtFecha } from '../api.js'

const ETIQUETA = {
  acumulacion: 'Puntos ganados',
  canje: 'Canje',
  reverso: 'Ajuste',
  ajuste: 'Ajuste',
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

  return (
    <div>
      <header className="cabecera-seccion">
        <span className="seccion-eyebrow">Movimientos</span>
        <h2>Historial</h2>
        <p className="muted">Cada carga, canje y ajuste de tus puntos.</p>
      </header>
      {error && (
        <p className="error" role="alert">
          {error}
          <button type="button" className="error-accion" onClick={cargar}>
            Reintentar
          </button>
        </p>
      )}

      <section className="panel panel-lectura">
        {cargando ? (
          <ul className="lista lista-ledger esqueleto" aria-busy="true" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <li key={i}>
                <div className="lista-info">
                  <span className="esq-linea esq-titulo" />
                  <span className="esq-linea" />
                </div>
                <span className="esq-linea" style={{ width: '4rem' }} />
              </li>
            ))}
          </ul>
        ) : (
          <ul className="lista lista-ledger" aria-busy="false">
            {movs.map((m) => (
              <li key={m.id}>
                <div className="lista-info">
                  <strong>{ETIQUETA[m.tipo] || m.tipo}</strong>
                  <span className="muted">{m.motivo || m.referencia || ''}</span>
                  <span className="muted fecha">{fmtFecha(m.created_at)}</span>
                </div>
                <span className={`delta ${m.cantidad < 0 ? 'neg' : 'pos'}`}>
                  {m.cantidad > 0 ? '+' : ''}
                  {m.cantidad}
                </span>
              </li>
            ))}
            {movs.length === 0 && <li className="muted">Todavía no tienes movimientos</li>}
          </ul>
        )}
      </section>
    </div>
  )
}
