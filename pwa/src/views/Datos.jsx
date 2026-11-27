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
        <section className="panel panel-lectura">
          <ul className="lista lista-ledger esqueleto" aria-busy="true" aria-hidden="true">
            {[0, 1, 2].map((i) => (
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

  const filas = [
    { k: 'Cédula', v: cliente.cedula || '-' },
    { k: 'Celular', v: cliente.telefono },
    { k: 'Nombre', v: cliente.nombre || '-' },
  ]
  if (cliente.email) filas.push({ k: 'Email', v: cliente.email })
  filas.push({ k: 'Miembro desde', v: fmtFecha(cliente.created_at) })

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

      <div className="saldo">
        <span className="saldo-v">{fmtPuntos(cliente.puntos)}</span>
        <span className="saldo-t">puntos disponibles</span>
      </div>

      {!cliente.cedula && (
        <form className="cedula-pendiente" onSubmit={guardarCedula}>
          <p className="muted">
            Agrega tu cédula para identificar tu cuenta en la estación. Es opcional para
            canjear.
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

      <section className="panel panel-lectura">
        <h3>Mis placas</h3>
        <ul className="lista lista-ledger">
          {placas.map((p) => (
            <li key={p}>
              <div className="lista-info">
                <strong>{p}</strong>
              </div>
            </li>
          ))}
          {placas.length === 0 && <li className="muted">Aún no tienes placas registradas</li>}
        </ul>
      </section>

      <section className="panel panel-lectura">
        <ul className="lista lista-ledger">
          {filas.map((f) => (
            <li key={f.k}>
              <div className="lista-info">
                <strong>{f.k}</strong>
              </div>
              <span className="valor">{f.v}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
