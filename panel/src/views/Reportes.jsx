import { useEffect, useState } from 'react'
import { api, fmtFecha } from '../api.js'

export default function Reportes() {
  const [ventas, setVentas] = useState([])
  const [canjes, setCanjes] = useState([])
  const [cedula, setCedula] = useState('')
  const [error, setError] = useState('')

  function cargarCanjes(q = '') {
    const filtro = q ? `?q=${encodeURIComponent(q)}` : ''
    api(`/admin/canjes${filtro}`).then(setCanjes).catch((e) => setError(e.message))
  }

  function cargar() {
    api('/admin/ventas?dias=14').then(setVentas).catch((e) => setError(e.message))
    cargarCanjes(cedula)
  }

  useEffect(() => {
    cargar()
  }, [])

  function buscar(e) {
    e.preventDefault()
    setError('')
    cargarCanjes(cedula)
  }

  const maxLitros = Math.max(1, ...ventas.map((v) => v.litros))

  return (
    <div>
      {error && <p className="error" role="alert">{error}</p>}

      <section className="panel seccion" aria-labelledby="reportes-ventas-titulo">
        <div className="seccion-cabecera">
          <h2 id="reportes-ventas-titulo">Ventas por día</h2>
          <span>Últimos 14 días</span>
        </div>
        <div className="tabla-wrap">
          <table aria-label="Ventas por día">
            <thead>
              <tr>
                <th scope="col">Día</th>
                <th scope="col">Ventas</th>
                <th scope="col">Litros</th>
                <th scope="col">Monto</th>
                <th scope="col">Puntos</th>
                <th scope="col"></th>
              </tr>
            </thead>
            <tbody>
              {ventas.map((v) => (
                <tr key={v.dia}>
                  <td data-label="Día">{v.dia}</td>
                  <td data-label="Ventas">{v.cantidad}</td>
                  <td data-label="Litros">{v.litros.toFixed(1)}</td>
                  <td data-label="Monto">{v.monto.toLocaleString('es-CO')}</td>
                  <td data-label="Puntos">{v.puntos}</td>
                  <td className="celda-barra">
                    <div className="barra">
                      <div
                        className="barra-fill"
                        style={{ '--progreso': `${(v.litros / maxLitros) * 100}%` }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
              {ventas.length === 0 && (
                <tr>
                  <td colSpan="6" className="muted">
                    Sin ventas registradas
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel seccion" aria-labelledby="reportes-canjes-titulo">
        <div className="seccion-cabecera">
          <h2 id="reportes-canjes-titulo">Códigos entregados</h2>
          <span>{canjes.length} registros</span>
        </div>
        <form className="fila" onSubmit={buscar}>
          <input
            inputMode="numeric"
            placeholder="Buscar por cédula del cliente"
            aria-label="Buscar por cédula del cliente"
            value={cedula}
            onChange={(e) => setCedula(e.target.value.replace(/[^0-9]/g, ''))}
          />
          <button type="submit">Buscar</button>
          {cedula && (
            <button
              type="button"
              onClick={() => {
                setCedula('')
                cargarCanjes('')
              }}
            >
              Limpiar
            </button>
          )}
        </form>
        <div className="tabla-wrap">
          <table aria-label="Códigos entregados">
            <thead>
              <tr>
                <th scope="col">Fecha</th>
                <th scope="col">Cliente</th>
                <th scope="col">Cédula</th>
                <th scope="col">Placa</th>
                <th scope="col">Premio</th>
                <th scope="col">Código</th>
                <th scope="col">Puntos</th>
              </tr>
            </thead>
            <tbody>
              {canjes.map((c) => (
                <tr key={c.id}>
                  <td data-label="Fecha">{fmtFecha(c.created_at)}</td>
                  <td data-label="Cliente">{c.cliente || '-'}</td>
                  <td data-label="Cédula">{c.cedula || '-'}</td>
                  <td data-label="Placa">{c.placa || '-'}</td>
                  <td data-label="Premio">{c.premio || '-'}</td>
                  <td data-label="Código">
                    <span className="codigo-panel">{c.codigo}</span>
                  </td>
                  <td data-label="Puntos">{c.puntos_costo}</td>
                </tr>
              ))}
              {canjes.length === 0 && (
                <tr>
                  <td colSpan="7" className="muted">
                    Sin códigos entregados
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
