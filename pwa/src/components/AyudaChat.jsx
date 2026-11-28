import { useCallback, useEffect, useRef, useState } from 'react'
import { PREGUNTAS, responderFAQ } from '../ayuda.js'

const SALUDO = 'Hola. Elige una pregunta o escribe tu duda sobre el programa G-MAX.'
const FALLBACK =
  'No encontré una respuesta exacta. Puedes revisar las preguntas de Ayuda o consultar al personal de la estación.'

export default function AyudaChat({ onNavegar }) {
  const [abierto, setAbierto] = useState(false)
  const [mensajes, setMensajes] = useState([{ id: 0, autor: 'bot', texto: SALUDO }])
  const [entrada, setEntrada] = useState('')
  const cerrar = useCallback(() => setAbierto(false), [])
  const alternar = useCallback(() => setAbierto((actual) => !actual), [])
  const rootRef = useRef(null)
  const listaRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (!abierto) return undefined
    const cerrarConEscape = (e) => {
      if (e.key === 'Escape') cerrar()
    }
    const cerrarAfuera = (e) => {
      if (!rootRef.current?.contains(e.target)) cerrar()
    }
    document.addEventListener('keydown', cerrarConEscape)
    document.addEventListener('mousedown', cerrarAfuera)
    const foco = setTimeout(() => inputRef.current?.focus(), 120)
    return () => {
      document.removeEventListener('keydown', cerrarConEscape)
      document.removeEventListener('mousedown', cerrarAfuera)
      clearTimeout(foco)
    }
  }, [abierto, cerrar])

  useEffect(() => {
    if (listaRef.current) listaRef.current.scrollTop = listaRef.current.scrollHeight
  }, [mensajes])

  function agregarMensaje(autor, texto) {
    setMensajes((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), autor, texto },
    ])
  }

  function preguntar(texto) {
    const limpio = texto.trim()
    if (!limpio) return
    const respuesta = responderFAQ(limpio)
    agregarMensaje('usuario', limpio)
    agregarMensaje('bot', respuesta || FALLBACK)
    setEntrada('')
  }

  function enviar(e) {
    e.preventDefault()
    preguntar(entrada)
  }

  function verAyuda() {
    onNavegar?.('ayuda')
    cerrar()
  }

  return (
    <div className={`ayuda-rapida${abierto ? ' ayuda-rapida--abierto' : ''}`} ref={rootRef}>
      <button
        type="button"
        className="ayuda-rapida-btn"
        onClick={alternar}
        aria-label="Ayuda rápida"
        aria-expanded={abierto}
        aria-controls="ayuda-rapida-panel"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.9 8.9 0 0 1-3.9-.9L3 21l1.9-5.1A8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4z"></path>
        </svg>
        <span className="ayuda-rapida-btn-label">Ayuda rápida</span>
      </button>

      {abierto && (
        <div className="ayuda-rapida-panel" id="ayuda-rapida-panel" role="dialog" aria-label="Ayuda rápida G-MAX">
          <div className="ayuda-rapida-header">
            <div>
              <div className="ayuda-rapida-titulo">Ayuda G-MAX</div>
              <div className="ayuda-rapida-subtitulo">Orientación sobre el programa</div>
            </div>
            <button type="button" className="ayuda-rapida-cerrar" onClick={cerrar} aria-label="Cerrar ayuda">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          <div className="ayuda-rapida-mensajes" ref={listaRef} role="log" aria-live="polite">
            {mensajes.map((m) => (
              <div key={m.id} className={`ayuda-rapida-mensaje ayuda-rapida-mensaje--${m.autor}`}>
                {m.texto}
              </div>
            ))}
          </div>

          <button type="button" className="ayuda-rapida-ver" onClick={verAyuda}>
            Ver toda la Ayuda
          </button>

          <div className="ayuda-rapida-opciones" aria-label="Preguntas frecuentes">
            {PREGUNTAS.map((p) => (
              <button key={p.q} type="button" className="ayuda-rapida-opcion" onClick={() => preguntar(p.q)}>
                {p.q}
              </button>
            ))}
          </div>

          <form className="ayuda-rapida-form" onSubmit={enviar}>
            <input
              ref={inputRef}
              type="text"
              value={entrada}
              onChange={(e) => setEntrada(e.target.value)}
              placeholder="Escribe tu pregunta..."
              aria-label="Escribe tu pregunta sobre el programa"
              maxLength={300}
            />
            <button type="submit" disabled={!entrada.trim()} aria-label="Enviar pregunta">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
