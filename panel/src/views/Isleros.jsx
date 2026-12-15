import { useEffect, useState } from 'react'
import { api, fmtFecha } from '../api.js'
import Dialogo from '../components/Dialogo.jsx'

export default function Isleros() {
  const [isleros, setIsleros] = useState([])
  const [usuario, setUsuario] = useState('')
  const [nombre, setNombre] = useState('')
  const [password, setPassword] = useState('')
  const [verPassword, setVerPassword] = useState(false)
  const [detalle, setDetalle] = useState(null)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [dialogo, setDialogo] = useState(null)
  const [nuevaClave, setNuevaClave] = useState('')
  const [verNuevaClave, setVerNuevaClave] = useState(false)

  function cargar() {
    api('/admin/isleros')
      .then(setIsleros)
      .catch((e) => setError(e.message))
  }

  useEffect(() => {
    cargar()
  }, [])

  async function crear(e) {
    e.preventDefault()
    setError('')
    setAviso('')
    if (usuario.trim().length < 3) {
      setError('El usuario debe tener al menos 3 caracteres')
      return
    }
    if (nombre.trim().length < 2) {
      setError('El nombre debe tener al menos 2 caracteres')
      return
    }
    if (password.length < 10) {
      setError('La contraseña debe tener al menos 10 caracteres')
      return
    }
    try {
      await api('/admin/isleros', { method: 'POST', body: { usuario, nombre, password } })
      setUsuario('')
      setNombre('')
      setPassword('')
      setAviso('Islero creado')
      cargar()
    } catch (err) {
      setError(err.message)
    }
  }

  async function alternar(islero) {
    setError('')
    setAviso('')
    try {
      await api(`/admin/isleros/${islero.id}`, { method: 'PATCH', body: { activo: !islero.activo } })
      setAviso(islero.activo ? 'Islero desactivado' : 'Islero activado')
      cargar()
    } catch (err) {
      setError(err.message)
    }
  }

  function resetear(islero) {
    setError('')
    setAviso('')
    setNuevaClave('')
    setVerNuevaClave(false)
    setDialogo({ islero })
  }

  async function confirmarClave() {
    const actual = dialogo
    setDialogo(null)
    if (!actual) return
    setError('')
    setAviso('')
    if (nuevaClave.length < 10) {
      setError('La contraseña debe tener al menos 10 caracteres')
      return
    }
    try {
      await api(`/admin/isleros/${actual.islero.id}`, { method: 'PATCH', body: { password: nuevaClave } })
      setAviso('Contraseña actualizada')
    } catch (err) {
      setError(err.message)
    }
  }

  async function verRegistros(islero) {
    setError('')
    try {
      const registros = await api(`/admin/isleros/${islero.id}/registros?limite=50`)
      setDetalle({ islero, registros })
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <h2>Isleros</h2>
      <p className="muted">
        Cuentas del personal de isla. Solo pueden registrar clientes por placa, cédula y celular; cada cambio queda
        auditado.
      </p>

      {error && <p className="error" role="alert">{error}</p>}
      {aviso && <p className="ok" role="status">{aviso}</p>}

      <form className="fila" onSubmit={crear}>
        <input
          placeholder="Usuario"
          autoComplete="off"
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
          required
        />
        <input
          placeholder="Nombre completo"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
        />
        <div className="password-campo">
          <input
            type={verPassword ? 'text' : 'password'}
            placeholder="Contraseña (mín. 10)"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setVerPassword((v) => !v)}
            aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            aria-pressed={verPassword}
          >
            {verPassword ? 'Ocultar' : 'Mostrar'}
          </button>
        </div>
        <button type="submit">Crear islero</button>
      </form>

      <table aria-label="Isleros">
        <thead>
          <tr>
            <th scope="col">Usuario</th>
            <th scope="col">Nombre</th>
            <th scope="col">Estado</th>
            <th scope="col">Último acceso</th>
            <th scope="col">Registros</th>
            <th scope="col"></th>
          </tr>
        </thead>
        <tbody>
          {isleros.map((i) => (
            <tr key={i.id}>
              <td data-label="Usuario">{i.usuario}</td>
              <td data-label="Nombre">{i.nombre || '-'}</td>
              <td data-label="Estado">{i.activo ? 'Activo' : 'Inactivo'}</td>
              <td data-label="Último acceso">{i.ultimo_acceso ? fmtFecha(i.ultimo_acceso) : 'Nunca'}</td>
              <td data-label="Registros">{i.registros}</td>
              <td className="celda-acciones">
                <button onClick={() => alternar(i)}>{i.activo ? 'Desactivar' : 'Activar'}</button>
                <button onClick={() => resetear(i)}>Clave</button>
                <button onClick={() => verRegistros(i)}>Registros</button>
              </td>
            </tr>
          ))}
          {isleros.length === 0 && (
            <tr>
              <td colSpan="6" className="muted">
                Aún no hay isleros creados.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {detalle && (
        <div className="panel-detalle">
          <div className="fila">
            <h3>Registros de {detalle.islero.nombre || detalle.islero.usuario}</h3>
            <button onClick={() => setDetalle(null)}>Cerrar</button>
          </div>
          <table aria-label="Registros del islero">
            <thead>
              <tr>
                <th scope="col">Fecha</th>
                <th scope="col">Placa</th>
                <th scope="col">Acción</th>
                <th scope="col">Cédula</th>
                <th scope="col">Celular</th>
                <th scope="col">IP</th>
              </tr>
            </thead>
            <tbody>
              {detalle.registros.map((r) => (
                <tr key={r.id}>
                  <td data-label="Fecha">{fmtFecha(r.created_at)}</td>
                  <td data-label="Placa">{r.placa}</td>
                  <td data-label="Acción">{r.accion === 'crear' ? 'Registro' : 'Actualización'}</td>
                  <td data-label="Cédula">{r.detalle?.despues?.cedula || '-'}</td>
                  <td data-label="Celular">{r.detalle?.despues?.telefono || '-'}</td>
                  <td data-label="IP">{r.ip || '-'}</td>
                </tr>
              ))}
              {detalle.registros.length === 0 && (
                <tr>
                  <td colSpan="6" className="muted">
                    Sin registros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {dialogo && (
        <Dialogo
          titulo="Nueva contraseña"
          descripcion={`Define la contraseña de ${dialogo.islero.usuario}. Debe tener al menos 10 caracteres.`}
          confirmar="Actualizar clave"
          onCancelar={() => setDialogo(null)}
          onConfirmar={confirmarClave}
        >
          <label>
            Contraseña
            <div className="password-campo">
              <input
                type={verNuevaClave ? 'text' : 'password'}
                autoComplete="new-password"
                value={nuevaClave}
                onChange={(event) => setNuevaClave(event.target.value)}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setVerNuevaClave((v) => !v)}
                aria-label={verNuevaClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                aria-pressed={verNuevaClave}
              >
                {verNuevaClave ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </label>
        </Dialogo>
      )}
    </div>
  )
}
