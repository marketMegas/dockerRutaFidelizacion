import { useEffect, useRef, useState } from 'react'
import { api, setToken } from '../api.js'
import RecompensaCard from '../components/RecompensaCard.jsx'

const PLACA_RE = /^[A-Z]{3}[0-9]{3}$/
const PLACA_MSG = 'La placa debe tener 3 letras y 3 números (ej. ABC123)'
const CEDULA_RE = /^[0-9]{6,10}$/
const CEDULA_MSG = 'La cédula debe tener solo números (6 a 10)'

const TITULOS = {
  placa: 'Registra tu placa',
  registro: 'Crea tu cuenta',
  codigo: 'Verifica tu código',
}

const PASOS = ['placa', 'registro', 'codigo']

const HERO = 'https://images.pexels.com/photos/40431732/pexels-photo-40431732.jpeg'

function formatearPlaca(valor) {
  const limpio = valor.toUpperCase().replace(/[^A-Z0-9]/g, '')
  const letras = limpio.replace(/[0-9]/g, '').slice(0, 3)
  const numeros = limpio.replace(/[A-Z]/g, '').slice(0, 3)
  return letras + numeros
}

export default function Login({ onLogin, abierto = false, onCerrar }) {
  const [premios, setPremios] = useState([])
  const [cargandoPremios, setCargandoPremios] = useState(true)
  const [errorCatalogo, setErrorCatalogo] = useState('')
  const [paso, setPaso] = useState('placa')
  const [placa, setPlaca] = useState('')
  const [telefono, setTelefono] = useState('')
  const [cedula, setCedula] = useState('')
  const [nombre, setNombre] = useState('')
  const [codigo, setCodigo] = useState('')
  const [telefonoParcial, setTelefonoParcial] = useState('')
  const [aviso, setAviso] = useState('')
  const [debug, setDebug] = useState('')
  const [error, setError] = useState('')
  const [aceptaTerminos, setAceptaTerminos] = useState(false)
  const [cargando, setCargando] = useState(false)
  const dialogRef = useRef(null)
  const placaRef = useRef(null)
  const codigoRef = useRef(null)

  function cargarCatalogo() {
    setErrorCatalogo('')
    setCargandoPremios(true)
    api('/catalogo')
      .then((data) => setPremios(data.premios || []))
      .catch((e) => setErrorCatalogo(e.message))
      .finally(() => setCargandoPremios(false))
  }

  useEffect(() => {
    cargarCatalogo()
  }, [])

  useEffect(() => {
    if (!abierto) return undefined
    const previo = document.activeElement
    const foco = setTimeout(() => {
      if (paso === 'codigo') codigoRef.current?.focus()
      else placaRef.current?.focus()
    }, 0)
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCerrar?.()
        return
      }
      if (e.key !== 'Tab') return
      const root = dialogRef.current
      if (!root) return
      const focusables = root.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      if (!focusables.length) return
      const primero = focusables[0]
      const ultimo = focusables[focusables.length - 1]
      if (e.shiftKey && document.activeElement === primero) {
        e.preventDefault()
        ultimo.focus()
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault()
        primero.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      clearTimeout(foco)
      document.removeEventListener('keydown', onKeyDown)
      if (previo instanceof HTMLElement) previo.focus()
    }
  }, [abierto, onCerrar, paso])

  async function pedirCodigo(telefonoRegistro) {
    setError('')
    setCargando(true)
    try {
      const body = { placa }
      if (telefonoRegistro) {
        body.telefono = telefonoRegistro
        body.cedula = cedula
        body.nombre = nombre
      }
      const data = await api('/auth/otp/request', { method: 'POST', body })
      setTelefonoParcial(data.telefono_parcial || '')
      setDebug(data.debug_codigo || '')
      setAviso(data.placa_nueva && !data.cliente_nuevo ? 'Agregaremos esta placa a tu cuenta.' : '')
      setPaso('codigo')
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  async function consultarPlaca(e) {
    e.preventDefault()
    if (!PLACA_RE.test(placa)) {
      setError(PLACA_MSG)
      return
    }
    setError('')
    setCargando(true)
    try {
      const data = await api('/auth/identificar', { method: 'POST', body: { placa } })
      if (data.existe) {
        await pedirCodigo()
      } else {
        setPaso('registro')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  async function registrar(e) {
    e.preventDefault()
    if (!PLACA_RE.test(placa)) {
      setPaso('placa')
      setError(PLACA_MSG)
      return
    }
    if (!CEDULA_RE.test(cedula)) {
      setError(CEDULA_MSG)
      return
    }
    if (!aceptaTerminos) {
      setError('Debes aceptar los términos y condiciones para continuar.')
      return
    }
    await pedirCodigo(telefono)
  }

  async function verificar(e) {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      const data = await api('/auth/otp/verify', { method: 'POST', body: { placa, codigo } })
      setToken(data.access_token)
      onLogin()
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  const indice = Math.max(0, PASOS.indexOf(paso))

  const formulario = (
    <>
      {paso === 'placa' && (
        <form onSubmit={consultarPlaca}>
          <div className="login-modal-head">
            <button type="button" className="login-modal-cerrar" onClick={onCerrar} aria-label="Cerrar">
              ×
            </button>
            <h2 id="login-modal-titulo" className="login-panel-titulo">
              <span className="login-panel-titulo-bienvenida">
                <span className="login-panel-titulo-linea">Bienvenido al Programa de Fidelización de Puntos</span>
                <span className="login-panel-titulo-marca">G-MAX</span>
              </span>
              <span className="login-panel-titulo-paso">Registra tu placa</span>
            </h2>
          </div>
          <label>
            Número de placa
            <input
              ref={placaRef}
              className="entrada-placa"
              placeholder="ABC123"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={6}
              pattern="[A-Za-z]{3}[0-9]{3}"
              title="3 letras y 3 números (ej. ABC123)"
              aria-invalid={placa.length > 0 && !PLACA_RE.test(placa)}
              value={placa}
              onChange={(e) => setPlaca(formatearPlaca(e.target.value))}
              required
            />
          </label>
          <p className="muted">3 letras y 3 números (ABC123)</p>
          <label className="login-check-terminos">
            <input
              type="checkbox"
              checked={aceptaTerminos}
              onChange={(e) => setAceptaTerminos(e.target.checked)}
              required
            />
            <span>
              Acepto los{' '}
              <a href="https://megas.com.co/politica-de-tratamiento-de-datos-personales/" target="_blank" rel="noopener noreferrer">
                términos y condiciones
              </a>{' '}
              y la política de tratamiento de datos.
            </span>
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button disabled={cargando || !aceptaTerminos}>{cargando ? 'Consultando...' : 'Continuar'}</button>
        </form>
      )}

      {paso === 'registro' && (
        <form onSubmit={registrar}>
          <div className="login-modal-head">
            <button type="button" className="login-modal-cerrar" onClick={onCerrar} aria-label="Cerrar">
              ×
            </button>
            <h2 id="login-modal-titulo" className="login-panel-titulo">{TITULOS.registro}</h2>
          </div>
          <p className="muted">No encontramos tu placa. Regístrate para empezar.</p>
          <label>
            Número de celular
            <input
              inputMode="tel"
              placeholder="300 000 0000"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              required
            />
          </label>
          <label>
            Número de cédula
            <input
              inputMode="numeric"
              placeholder="1098765432"
              value={cedula}
              onChange={(e) => setCedula(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))}
              required
            />
          </label>
          <p className="muted">La cédula identifica tu cuenta en la estación.</p>
          <label>
            Tu nombre
            <input placeholder="Opcional" maxLength={120} value={nombre} onChange={(e) => setNombre(e.target.value.slice(0, 120))} />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button disabled={cargando}>{cargando ? 'Enviando...' : 'Recibir código'}</button>
          <button type="button" className="link" onClick={() => { setPaso('placa'); setError(''); setAceptaTerminos(false) }}>
            Cambiar placa
          </button>
        </form>
      )}

      {paso === 'codigo' && (
        <form onSubmit={verificar}>
          <div className="login-modal-head">
            <button type="button" className="login-modal-cerrar" onClick={onCerrar} aria-label="Cerrar">
              ×
            </button>
            <h2 id="login-modal-titulo" className="login-panel-titulo">{TITULOS.codigo}</h2>
          </div>
          <p className="muted">Enviamos un código al celular {telefonoParcial}.</p>
          {aviso && <p className="ok">{aviso}</p>}
          <label>
            Código de verificación
            <input
              ref={codigoRef}
              className="otp"
              inputMode="numeric"
              maxLength="6"
              placeholder="000000"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              required
            />
          </label>
          {debug && <p className="demo">Código de prueba: {debug}</p>}
          {error && <p className="error" role="alert">{error}</p>}
          <button disabled={cargando}>{cargando ? 'Verificando...' : 'Entrar'}</button>
          <button type="button" className="link" onClick={() => { setPaso('placa'); setError('') }}>
            Cambiar placa
          </button>
        </form>
      )}
    </>
  )

  return (
    <div className="login">
      {abierto && (
        <div className="login-modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onCerrar?.()}>
          <div
            className="login-modal"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="login-modal-titulo"
          >
            {formulario}
          </div>
        </div>
      )}

      <section className="login-premios">
        <div className="login-premios-top">
          <div className="login-hero">
            <div className="login-hero-texto">
              <h1>
                <span className="login-hero-label">Programa</span>
                <span className="login-hero-titulo">
                  Puntos <span className="marca-gmax">CLUB G-MAX</span>
                </span>
              </h1>
              <p>Suma puntos por cada litro que cargas. Mientras más cargues, más puntos por litro.</p>
            </div>
          </div>
          <img className="login-hero-img" src="/hero-inicio.jpg" alt="Promoción Club G-MAX" loading="lazy" />
        </div>
        <header className="cabecera-seccion">
          <span className="seccion-eyebrow">Catálogo G-MAX</span>
          <h2>Recompensas</h2>
        </header>
        {errorCatalogo && (
          <p className="error" role="alert">
            {errorCatalogo}
            <button type="button" className="error-accion" onClick={cargarCatalogo}>
              Reintentar
            </button>
          </p>
        )}
        {cargandoPremios ? (
          <div className="premios premios-ledger" aria-busy="true">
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
          <div className="premios premios-ledger" aria-busy="false">
            {premios.map((r) => (
              <RecompensaCard key={r.clave} recompensa={r} mostrarProgreso={false} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
