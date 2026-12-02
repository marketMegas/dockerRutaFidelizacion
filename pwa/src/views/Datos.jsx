import { useState } from 'react'
import { api, fmtFecha, fmtPuntos } from '../api.js'

export default function Datos({ cliente, refrescar }) {
  const [cedula, setCedula] = useState('')
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  if (!cliente) {
    return (
      <div className="datos">
        <header className="cabecera-seccion">
          <span className="seccion-eyebrow">Mi cuenta</span>
          <h2>Mis datos</h2>
        </header>
        <section className="panel panel-lectura datos-panel">
          <ul className="lista lista-ledger esqueleto" aria-busy="true" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <li key={i}>
                <div className="lista-info">
                  <span className="esq-linea esq-titulo" />
                  <span className="esq-linea" />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    )
  }

  const placas = cliente.placas?.length ? cliente.placas : cliente.placa ? [cliente.placa] : []
  const nombre = cliente.nombre?.trim() || 'Cliente G-MAX'
  const inicial = nombre.charAt(0).toUpperCase()

  const info = [
    { k: 'Cédula', v: cliente.cedula || 'Sin registrar' },
    { k: 'Celular', v: cliente.telefono || '-' },
    { k: 'Nombre', v: cliente.nombre || '-' },
    ...(cliente.email ? [{ k: 'Email', v: cliente.email }] : []),
    { k: 'Miembro desde', v: fmtFecha(cliente.created_at) },
  ]

  async function guardarCedula(e) {
    e.preventDefault()
    setError('')
    setGuardando(true)
    try {
      await api('/clientes/me', { method: 'PATCH', body: { cedula } })
      setCedula('')
      await refrescar()
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="datos">
      <header className="cabecera-seccion">
        <span className="seccion-eyebrow">Mi cuenta</span>
        <h2>Mis datos</h2>
        <p className="muted">Tu identificación y las placas asociadas a tus puntos.</p>
      </header>

      <section className="datos-perfil panel-lectura" aria-label="Resumen de cuenta">
        <div className="datos-perfil-id">
          <span className="datos-avatar" aria-hidden="true">{inicial}</span>
          <div>
            <p className="datos-nombre">{nombre}</p>
            <p className="datos-sub muted">Cuenta activa en el programa</p>
          </div>
        </div>
        <div className="datos-puntos">
          <span className="datos-puntos-v">{fmtPuntos(cliente.puntos)}</span>
          <span className="datos-puntos-t">puntos disponibles</span>
        </div>
      </section>

      {!cliente.cedula && (
        <form className="cedula-pendiente" onSubmit={guardarCedula}>
          <p className="muted">
            Agrega tu cédula para identificar tu cuenta en la estación. Es opcional para canjear.
          </p>
          <div className="fila">
            <input
              inputMode="numeric"
              placeholder="1098765432"
              value={cedula}
              onChange={(e) => setCedula(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))}
              required
            />
            <button disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar cédula'}</button>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
        </form>
      )}

      <div className="datos-grid">
        <section className="panel panel-lectura datos-panel">
          <div className="datos-panel-head">
            <h3>Información personal</h3>
          </div>
          <dl className="datos-lista">
            {info.map((f) => (
              <div key={f.k} className="datos-item">
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="panel panel-lectura datos-panel">
          <div className="datos-panel-head">
            <h3>Mis placas</h3>
            <span className="datos-badge">{placas.length}</span>
          </div>
          {placas.length > 0 ? (
            <ul className="datos-placas" aria-label="Placas registradas">
              {placas.map((p) => (
                <li key={p} className="datos-placa">{p}</li>
              ))}
            </ul>
          ) : (
            <p className="muted">Aún no tienes placas registradas.</p>
          )}
        </section>
      </div>
    </div>
  )
}
