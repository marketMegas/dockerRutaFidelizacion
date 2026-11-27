import { useEffect, useState } from 'react'
import { api, fmtFecha } from '../api.js'
import Dialogo from '../components/Dialogo.jsx'

export default function Clientes({ busquedaInicial = '' }) {
  const [q, setQ] = useState(busquedaInicial)
  const [data, setData] = useState({ total: 0, clientes: [] })
  const [detalle, setDetalle] = useState(null)
  const [nuevaPlaca, setNuevaPlaca] = useState('')
  const [nuevaCedula, setNuevaCedula] = useState('')
  const [error, setError] = useState('')
  const [dialogo, setDialogo] = useState(null)

  function cargar(termino = q) {
    return api(`/admin/clientes?q=${encodeURIComponent(termino)}`)
      .then(setData)
      .catch((e) => setError(e.message))
  }

  function buscar(termino = q) {
    setQ(termino)
    const url = new URL(window.location.href)
    if (termino) url.searchParams.set('q', termino)
    else url.searchParams.delete('q')
    window.history.replaceState(null, '', url)
    cargar(termino)
  }

  useEffect(() => {
    setQ(busquedaInicial)
    cargar(busquedaInicial)
  }, [busquedaInicial])

  async function ver(id) {
    try {
      const info = await api(`/admin/clientes/${id}`)
      setDetalle(info)
      setNuevaCedula(info.cliente.cedula || '')
    } catch (e) {
      setError(e.message)
    }
  }

  async function guardarCedula(e) {
    e.preventDefault()
    setError('')
    try {
      await api(`/admin/clientes/${detalle.cliente.id}`, { method: 'PATCH', body: { cedula: nuevaCedula } })
      await ver(detalle.cliente.id)
      cargar()
    } catch (err) {
      setError(err.message)
    }
  }

  async function agregarPlaca(e) {
    e.preventDefault()
    setError('')
    try {
      await api(`/admin/clientes/${detalle.cliente.id}/vehiculos`, { method: 'POST', body: { placa: nuevaPlaca } })
      setNuevaPlaca('')
      await ver(detalle.cliente.id)
      cargar()
    } catch (err) {
      setError(err.message)
    }
  }

  function quitarPlaca(vehiculoId) {
    setDialogo({ tipo: 'placa', id: vehiculoId })
  }

  function reversar(movId) {
    setDialogo({ tipo: 'reverso', id: movId })
  }

  async function confirmarDialogo() {
    const actual = dialogo
    setDialogo(null)
    if (!actual || !detalle) return
    setError('')
    try {
      if (actual.tipo === 'placa') {
        await api(`/admin/clientes/${detalle.cliente.id}/vehiculos/${actual.id}`, { method: 'DELETE' })
      } else {
        await api(`/admin/movimientos/${actual.id}/reverso`, {
          method: 'POST',
          body: { motivo: 'reverso desde panel' },
        })
      }
      await ver(detalle.cliente.id)
      cargar()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <h2>Clientes</h2>
      <div className="fila">
        <input
          type="search"
          name="q"
          placeholder="Buscar por placa, cédula, teléfono o nombre…"
          aria-label="Buscar clientes"
          autoComplete="off"
          spellCheck={false}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && buscar()}
        />
        <button type="button" onClick={() => buscar()}>Buscar</button>
        <span className="muted">{data.total} clientes</span>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <table aria-label="Clientes">
        <thead>
          <tr>
            <th scope="col">Placas</th>
            <th scope="col">Cédula</th>
            <th scope="col">Teléfono</th>
            <th scope="col">Nombre</th>
            <th scope="col">Nivel</th>
            <th scope="col">Puntos</th>
            <th scope="col"></th>
          </tr>
        </thead>
        <tbody>
          {data.clientes.map((c) => (
            <tr key={c.id}>
              <td data-label="Placas">{(c.placas || []).join(', ') || c.placa || '-'}</td>
              <td data-label="Cédula">{c.cedula || '-'}</td>
              <td data-label="Teléfono">{c.telefono}</td>
              <td data-label="Nombre">{c.nombre || '-'}</td>
              <td data-label="Nivel">
                {c.nivel ? (
                  <span className="nivel-celda">
                    <span className="nivel-tag">{c.nivel.nombre}</span>
                    <span className="muted">x{c.nivel.multiplicador.toFixed(2)}</span>
                  </span>
                ) : (
                  '-'
                )}
              </td>
              <td data-label="Puntos">{c.puntos}</td>
              <td className="celda-acciones">
                <button onClick={() => ver(c.id)}>Detalle</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {detalle && (
        <div className="panel-detalle">
          <div className="fila">
            <h3>
              {detalle.cliente.nombre || detalle.cliente.telefono}
              {detalle.cliente.cedula ? ` - C.C. ${detalle.cliente.cedula}` : ''}
              {detalle.cliente.placa ? ` - ${detalle.cliente.placa}` : ''} - {detalle.cliente.puntos} pts
              {detalle.cliente.nivel
                ? ` - Nivel ${detalle.cliente.nivel.nombre} (x${detalle.cliente.nivel.multiplicador.toFixed(2)})`
                : ''}
            </h3>
            <button onClick={() => setDetalle(null)}>Cerrar</button>
          </div>

          <h4>Cédula</h4>
          <form className="fila" onSubmit={guardarCedula}>
            <input
              inputMode="numeric"
              placeholder="1098765432"
              value={nuevaCedula}
              onChange={(e) => setNuevaCedula(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))}
            />
            <button type="submit">{detalle.cliente.cedula ? 'Actualizar cédula' : 'Agregar cédula'}</button>
          </form>

          <h4>Placas</h4>
          <ul className="placas-cliente">
            {(detalle.cliente.placas || []).map((v) => (
              <li key={v.id}>
                <span>{v.placa}</span>
                <button onClick={() => quitarPlaca(v.id)}>Quitar</button>
              </li>
            ))}
            {(detalle.cliente.placas || []).length === 0 && <li className="muted">Sin placas</li>}
          </ul>
          <form className="fila" onSubmit={agregarPlaca}>
            <input
              className="input-placa"
              placeholder="ABC123"
              value={nuevaPlaca}
              onChange={(e) => setNuevaPlaca(e.target.value.toUpperCase())}
            />
            <button type="submit">Agregar placa</button>
          </form>

          <h4>Movimientos</h4>
          <table aria-label="Movimientos del cliente">
            <thead>
              <tr>
                <th scope="col">Fecha</th>
                <th scope="col">Tipo</th>
                <th scope="col">Cantidad</th>
                <th scope="col">Saldo</th>
                <th scope="col">Motivo</th>
                <th scope="col"></th>
              </tr>
            </thead>
            <tbody>
              {detalle.movimientos.map((m) => (
                <tr key={m.id}>
                  <td data-label="Fecha">{fmtFecha(m.created_at)}</td>
                  <td data-label="Tipo">{m.tipo}</td>
                  <td data-label="Cantidad" className={m.cantidad < 0 ? 'neg' : 'pos'}>{m.cantidad}</td>
                  <td data-label="Saldo">{m.saldo_resultante}</td>
                  <td data-label="Motivo">{m.motivo}</td>
                  <td className="celda-acciones">
                    {(m.tipo === 'acumulacion' || m.tipo === 'canje') && (
                      <button onClick={() => reversar(m.id)}>Reversar</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <h4>Ventas</h4>
          <table aria-label="Ventas del cliente">
            <thead>
              <tr>
                <th scope="col">Fecha</th>
                <th scope="col">Factura</th>
                <th scope="col">Litros</th>
                <th scope="col">Puntos</th>
                <th scope="col">Placa</th>
                <th scope="col">Origen</th>
              </tr>
            </thead>
            <tbody>
              {detalle.ventas.map((v) => (
                <tr key={v.id}>
                  <td data-label="Fecha">{fmtFecha(v.created_at)}</td>
                  <td data-label="Factura">{v.id_externo}</td>
                  <td data-label="Litros">{v.volumen_litros}</td>
                  <td data-label="Puntos">{v.puntos_otorgados}</td>
                  <td data-label="Placa">{v.placa || '-'}</td>
                  <td data-label="Origen">{v.origen}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {dialogo && (
        <Dialogo
          titulo={dialogo.tipo === 'placa' ? 'Quitar placa' : 'Reversar movimiento'}
          descripcion={
            dialogo.tipo === 'placa'
              ? 'La placa dejará de estar asociada al cliente.'
              : 'El movimiento se reversará y el saldo del cliente volverá a calcularse.'
          }
          confirmar={dialogo.tipo === 'placa' ? 'Quitar placa' : 'Reversar'}
          peligro
          onCancelar={() => setDialogo(null)}
          onConfirmar={confirmarDialogo}
        />
      )}
    </div>
  )
}
