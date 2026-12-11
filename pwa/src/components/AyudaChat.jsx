import { useCallback, useEffect, useRef, useState } from 'react'
import { PREGUNTAS_GUIA, responderFAQ } from '../ayuda.js'
import './ChatbotWidget.css'
import './AyudaChat.css'

const FALLBACK =
  'No encontré una respuesta exacta. Puedes revisar las preguntas de Ayuda para más información.'

export default function AyudaChat({ vistaActual }) {
  const [abierto, setAbierto] = useState(false)
  const [mensajes, setMensajes] = useState([])
  const [entrada, setEntrada] = useState('')
  const [preguntaActual, setPreguntaActual] = useState('')
  const cerrar = useCallback(() => setAbierto(false), [])
  const alternar = useCallback(() => setAbierto((actual) => !actual), [])
  const rootRef = useRef(null)
  const inputRef = useRef(null)

  const preguntas = PREGUNTAS_GUIA.filter((p) => {
    if (p.q === preguntaActual) return false
    if (vistaActual === 'recompensas' && /recompensa/i.test(p.q)) return false
    if (vistaActual === 'funcionamiento' && /acumular|nivel|funciona/i.test(p.q)) return false
    if (vistaActual === 'ayuda' && /ayuda|c[oó]digo|registro|entro/i.test(p.q)) return false
    return true
  })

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
    const foco = setTimeout(() => inputRef.current?.focus(), 150)
    return () => {
      document.removeEventListener('keydown', cerrarConEscape)
      document.removeEventListener('mousedown', cerrarAfuera)
      clearTimeout(foco)
    }
  }, [abierto, cerrar])

  function preguntar(texto) {
    const limpio = texto.trim()
    if (!limpio) return
    const id = Date.now()
    const respuesta = responderFAQ(limpio)
    setMensajes([{ id, autor: 'bot', texto: respuesta || FALLBACK }])
    setPreguntaActual(limpio)
    setEntrada('')
  }

  function enviar(e) {
    e.preventDefault()
    preguntar(entrada)
  }

  function limpiarChat() {
    setMensajes([])
    setPreguntaActual('')
    setEntrada('')
    inputRef.current?.focus()
  }

  return (
    <div ref={rootRef}>
      {!abierto && (
        <button type="button" className="chatbot-fab chatbot-fab--destacado" onClick={alternar} aria-label="Abrir Guia Rápida">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
          <span className="chatbot-fab-label">Guia Rápida</span>
        </button>
      )}

      {abierto && (
        <div className="chatbot-widget ayuda-widget" id="ayuda-rapida-panel" role="dialog" aria-label="Guia Rápida G-MAX">
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <div className="chatbot-avatar" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.9 8.9 0 0 1-3.9-.9L3 21l1.9-5.1A8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4z"></path>
                  <path d="M12 8.2l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z"></path>
                </svg>
              </div>
              <div>
                <div className="chatbot-title">Bienvenido a la guía rápida</div>
                <div className="chatbot-subtitle">Encontrarás información sobre el programa</div>
              </div>
            </div>
            <div className="chatbot-header-actions">
              <button type="button" className="chatbot-icon-btn" onClick={limpiarChat} title="Limpiar chat" aria-label="Limpiar chat">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
              </button>
              <button type="button" className="chatbot-icon-btn" onClick={cerrar} title="Cerrar" aria-label="Cerrar">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
          </div>

          <div className="chatbot-mensajes ayuda-mensajes" role="log" aria-live="polite">
            {mensajes.map((m) => (
              <div key={m.id} className={`chatbot-mensaje chatbot-mensaje--${m.autor}`}>
                <div className="chatbot-mensaje-bloque">
                  <div className="chatbot-mensaje-burbuja">{m.texto}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="chatbot-sugerencias" aria-label="Preguntas frecuentes">
            {preguntas.map((p) => (
              <button key={p.q} type="button" className="chatbot-sugerencia" onClick={() => preguntar(p.q)}>
                {p.q}
              </button>
            ))}
          </div>

          <form className="chatbot-form" onSubmit={enviar}>
            <input
              ref={inputRef}
              className="chatbot-input"
              type="text"
              value={entrada}
              onChange={(e) => setEntrada(e.target.value)}
              placeholder="Escribe tu pregunta..."
              aria-label="Escribe tu pregunta sobre el programa"
              maxLength={300}
            />
            <button className="chatbot-enviar" type="submit" disabled={!entrada.trim()} aria-label="Enviar pregunta">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
