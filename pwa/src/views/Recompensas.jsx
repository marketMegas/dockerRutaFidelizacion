import { useEffect, useState } from 'react'
import { api } from '../api.js'
import RecompensaCard from '../components/RecompensaCard.jsx'

export default function Recompensas({ onSesion }) {
  const [premios, setPremios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  function cargar() {
    setError('')
    setCargando(true)
    api('/catalogo')
      .then((data) => setPremios(data.premios || []))
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargar()
  }, [])

  return (
    <div>
      <header className="cabecera-seccion">
        <span className="seccion-eyebrow">Catálogo G-MAX</span>
        <h2>Recompensas</h2>
        <p className="muted">Inicia sesión para canjear premios con tus puntos.</p>
      </header>
      {error && (
        <p className="error" role="alert">
          {error}
          <button type="button" className="error-accion" onClick={cargar}>
            Reintentar
          </button>
        </p>
      )}

      {cargando ? (
        <div className="premios" aria-busy="true">
          {[0, 1].map((i) => (
            <div key={i} className="premio-card esqueleto" aria-hidden="true">
              <span className="premio-media esq-media" />
              <div className="premio-cuerpo">
                <span className="esq-linea esq-titulo" />
                <span className="esq-linea" />
                <span className="esq-barra" />
              </div>
            </div>
          ))}
        </div>
      ) : premios.length === 0 ? (
        <p className="vacio">Aún no hay premios disponibles</p>
      ) : (
        <div className="premios" aria-busy="false">
          {premios.map((p) => (
            <RecompensaCard key={p.clave} recompensa={p} mostrarProgreso={false} />
          ))}
        </div>
      )}

      <section className="panel recompensas-cta-panel">
        <p className="muted">Tu saldo y tus códigos aparecen al iniciar sesión.</p>
        <button type="button" className="primario recompensas-cta-btn" onClick={onSesion}>
          Iniciar sesión para canjear
        </button>
      </section>
    </div>
  )
}
