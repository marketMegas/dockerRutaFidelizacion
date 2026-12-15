import { useRef, useState } from 'react'
import { api, setSesion } from '../api.js'

const TIPOS = [
  { id: 'admin', label: 'Administrador' },
  { id: 'islero', label: 'Islero' },
]

export default function Login({ onLogin }) {
  const tabsRef = useRef([])
  const [tipo, setTipo] = useState('admin')
  const [usuario, setUsuario] = useState('admin')
  const [password, setPassword] = useState('')
  const [verPassword, setVerPassword] = useState(false)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  function cambiarTipo(nuevo) {
    setTipo(nuevo)
    setUsuario(nuevo === 'admin' ? 'admin' : '')
    setPassword('')
    setError('')
  }

  function moverTipo(event, indice) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    let siguiente
    if (event.key === 'Home') siguiente = 0
    else if (event.key === 'End') siguiente = TIPOS.length - 1
    else if (event.key === 'ArrowRight') siguiente = (indice + 1) % TIPOS.length
    else siguiente = (indice - 1 + TIPOS.length) % TIPOS.length
    cambiarTipo(TIPOS[siguiente].id)
    tabsRef.current[siguiente]?.focus()
  }

  async function entrar(e) {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      const endpoint = tipo === 'islero' ? '/auth/islero' : '/auth/admin'
      const data = await api(endpoint, { method: 'POST', body: { usuario, password } })
      const rol = data.rol || tipo
      setSesion(data.access_token, rol, data.nombre || '')
      onLogin(rol, data.nombre || '')
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className={tipo === 'islero' ? 'login login-islero' : 'login'}>
      <form
        id="login-formulario"
        role="tabpanel"
        aria-labelledby={`login-tab-${tipo}`}
        onSubmit={entrar}
      >
        <img
          className="login-logo"
          src="/panel/logo.png"
          alt="Panel de control Fidelización G-MAX"
          width="500"
          height="176"
        />
        <p className="login-kicker">Fidelización G-MAX</p>
        <h1>{tipo === 'islero' ? 'Módulo de isleros' : 'Panel de control'}</h1>
        <p className="login-sub">
          {tipo === 'islero' ? 'Registro de clientes en isla' : 'Acceso para administradores'}
        </p>

        <div className="login-tabs" role="tablist" aria-label="Tipo de acceso">
          {TIPOS.map(({ id, label }, indice) => (
            <button
              key={id}
              ref={(elemento) => {
                tabsRef.current[indice] = elemento
              }}
              id={`login-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={tipo === id}
              aria-controls="login-formulario"
              tabIndex={tipo === id ? 0 : -1}
              className={tipo === id ? 'activo' : ''}
              onClick={() => cambiarTipo(id)}
              onKeyDown={(event) => moverTipo(event, indice)}
            >
              {label}
            </button>
          ))}
        </div>

        <label>
          Usuario
          <input
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            autoComplete="username"
            required
          />
        </label>
        <label>
          Contraseña
          <div className="password-campo">
            <input
              type={verPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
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
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" disabled={cargando}>{cargando ? 'Entrando...' : 'Entrar'}</button>
      </form>
    </main>
  )
}
