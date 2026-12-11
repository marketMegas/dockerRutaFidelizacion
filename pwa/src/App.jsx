import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { api, getToken, setToken } from './api.js'
import Navbar from './components/Navbar.jsx'
import Sidebar from './components/Sidebar.jsx'
import ConfirmarModal from './components/ConfirmarModal.jsx'
import Login from './views/Login.jsx'
import Datos from './views/Datos.jsx'
import Saldo from './views/Saldo.jsx'
import Historial from './views/Historial.jsx'
import Canjes from './views/Canjes.jsx'
import Funcionamiento from './views/Funcionamiento.jsx'
import Ayuda from './views/Ayuda.jsx'
import Recompensas from './views/Recompensas.jsx'
import ChatbotWidget from './components/ChatbotWidget.jsx'
import AyudaChat from './components/AyudaChat.jsx'

const TABS_CLIENTE = [
  { key: 'datos', label: 'Mis datos' },
  { key: 'historial', label: 'Historial' },
]

export default function App() {
  const [logueado, setLogueado] = useState(!!getToken())
  const [cliente, setCliente] = useState(null)
  const [vista, setVista] = useState('inicio')
  const [error, setError] = useState('')
  const [loginAbierto, setLoginAbierto] = useState(!getToken())
  const [confirmSalir, setConfirmSalir] = useState(false)
  const desdePopstate = useRef(false)

  const navegar = useCallback((destino) => {
    setVista((actual) => {
      if (actual === destino) return actual
      if (!desdePopstate.current) {
        window.history.pushState({ pwa: true, vista: destino }, '')
      }
      return destino
    })
    if (destino !== 'inicio') setLoginAbierto(false)
  }, [])

  useEffect(() => {
    window.history.replaceState({ pwa: true, vista: 'inicio' }, '')
    const onPopState = () => {
      desdePopstate.current = true
      setVista('inicio')
      setLoginAbierto(false)
      window.history.pushState({ pwa: true, vista: 'inicio' }, '')
      setTimeout(() => {
        desdePopstate.current = false
      }, 0)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const cargarPerfil = useCallback(async () => {
    try {
      setCliente(await api('/clientes/me'))
      setError('')
    } catch (e) {
      setError(e.message)
    }
  }, [])

  useEffect(() => {
    if (logueado) cargarPerfil()
  }, [logueado, cargarPerfil])

  useLayoutEffect(() => {
    const html = document.documentElement
    const limpiarClase = () => {
      html.classList.remove('login-inicial')
      document.body.classList.remove('login-inicial')
      delete html.dataset.loginLock
    }
    if (!loginAbierto) {
      limpiarClase()
      html.style.overflow = ''
      document.body.style.overflow = ''
      return undefined
    }
    const prevHtmlOverflow = html.dataset.loginLock ? '' : html.style.overflow
    const prevBodyOverflow = html.dataset.loginLock ? '' : document.body.style.overflow
    html.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    return () => {
      html.style.overflow = prevHtmlOverflow
      document.body.style.overflow = prevBodyOverflow
      limpiarClase()
    }
  }, [loginAbierto])

  function abrirLogin() {
    navegar('inicio')
    setLoginAbierto(true)
  }

  function entrar() {
    setLogueado(true)
    navegar('inicio')
    setLoginAbierto(false)
  }

  function pedirSalir() {
    setConfirmSalir(true)
  }

  function salir() {
    setConfirmSalir(false)
    setToken('')
    setLogueado(false)
    setCliente(null)
    navegar('inicio')
    setLoginAbierto(false)
  }

  function seccion() {
    switch (vista) {
      case 'funcionamiento':
        return <Funcionamiento />
      case 'ayuda':
        return <Ayuda />
      case 'recompensas':
        return logueado ? (
          <Canjes cliente={cliente} refrescar={cargarPerfil} />
        ) : (
          <Recompensas onSesion={abrirLogin} />
        )
      case 'inicio':
        return logueado ? (
          <Saldo cliente={cliente} refrescar={cargarPerfil} onNavegar={navegar} />
        ) : (
          <Login onLogin={entrar} abierto={loginAbierto} onCerrar={() => setLoginAbierto(false)} />
        )
      case 'datos':
        return <Datos cliente={cliente} refrescar={cargarPerfil} />
      case 'historial':
        return <Historial cliente={cliente} refrescar={cargarPerfil} />
      default:
        return null
    }
  }

  const enLogin = !logueado && vista === 'inicio'
  const conTabsCliente = logueado && (vista === 'datos' || vista === 'historial')

  return (
    <div className={`app${logueado ? ' con-sidebar' : ''}${conTabsCliente ? ' con-tabs' : ''}`}>
      <Navbar
        vista={vista}
        onNavegar={navegar}
        logueado={logueado}
        puntos={cliente?.puntos}
        onSesion={logueado ? pedirSalir : abrirLogin}
      />

      <div className="contenido">
        {logueado && (
          <Sidebar cliente={cliente} vista={vista} onNavegar={navegar} onSalir={pedirSalir} />
        )}

        <div className="contenido-principal">
          {enLogin ? (
            seccion()
          ) : (
            <main className={`vista${vista === 'recompensas' ? ` vista--recompensas${!logueado ? ' vista--recompensas-publica' : ''}` : ''}`}>
              {error && <p className="error" role="alert">{error}</p>}
              {seccion()}
            </main>
          )}
        </div>
      </div>

      <footer className="pie-app">
        <span className="pie-app-marca">
          Programa de Fidelización puntos{' '}
          <span className="marca-gmax">G-MAX</span>
        </span>
        <a
          className="pie-app-link"
          href="/Politica%20de%20Datos%20personales%20-%20Megas.pdf"
          target="_blank"
          rel="noopener noreferrer"
        >
          Políticas de privacidad
        </a>
      </footer>

      {conTabsCliente && (
        <nav className="tabs" aria-label="Mi cuenta">
          {TABS_CLIENTE.map((t) => (
            <button
              key={t.key}
              type="button"
              className={t.key === vista ? 'activo' : ''}
              aria-current={t.key === vista ? 'page' : undefined}
              onClick={() => navegar(t.key)}
            >
              {t.label}
            </button>
          ))}
        </nav>
      )}

      {logueado ? (
        <ChatbotWidget cliente={cliente} onNavegar={navegar} vistaActual={vista} />
      ) : (
        !logueado && vista !== 'ayuda' && <AyudaChat vistaActual={vista} />
      )}

      <ConfirmarModal
        abierto={confirmSalir}
        titulo="Cerrar sesión"
        mensaje="¿Seguro que deseas salir de tu cuenta?"
        nota="Podrás volver a entrar cuando quieras con tu placa."
        confirmarTexto="Sí, cerrar sesión"
        cancelarTexto="Cancelar"
        onConfirmar={salir}
        onCancelar={() => setConfirmSalir(false)}
      />
    </div>
  )
}
