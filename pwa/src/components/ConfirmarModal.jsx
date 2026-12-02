import { useEffect, useRef } from 'react'

export default function ConfirmarModal({ abierto, titulo, mensaje, confirmarTexto = 'Confirmar', cancelarTexto = 'Cancelar', onConfirmar, onCancelar }) {
  const cancelarRef = useRef(null)

  useEffect(() => {
    if (!abierto) return
    cancelarRef.current?.focus()
    function onKey(e) {
      if (e.key === 'Escape') onCancelar?.()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [abierto, onCancelar])

  if (!abierto) return null

  return (
    <div className="confirm-overlay" role="dialog" aria-modal="true" aria-label={titulo} onClick={(e) => e.target === e.currentTarget && onCancelar?.()}>
      <div className="confirm-modal">
        <div className="confirm-icono" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
            <polyline points="10 17 15 12 10 7" />
            <line x1="15" y1="12" x2="3" y2="12" />
          </svg>
        </div>
        <h2 className="confirm-titulo">{titulo}</h2>
        <p className="confirm-mensaje">{mensaje}</p>
        <div className="confirm-acciones">
          <button type="button" className="confirm-btn confirm-btn--cancelar" onClick={onCancelar} ref={cancelarRef}>
            {cancelarTexto}
          </button>
          <button type="button" className="confirm-btn confirm-btn--confirmar" onClick={onConfirmar}>
            {confirmarTexto}
          </button>
        </div>
      </div>
    </div>
  )
}
