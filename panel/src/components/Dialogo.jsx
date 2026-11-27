import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

export default function Dialogo({
  titulo,
  descripcion,
  confirmar = 'Confirmar',
  cancelar = 'Cancelar',
  peligro = false,
  children,
  onConfirmar,
  onCancelar,
}) {
  const dialogoRef = useRef(null)
  const confirmarRef = useRef(null)
  const cancelarRef = useRef(onCancelar)
  cancelarRef.current = onCancelar

  useEffect(() => {
    const anterior = document.activeElement
    const objetivo = dialogoRef.current?.querySelector('input, textarea, select') || confirmarRef.current
    objetivo?.focus()

    function manejarTeclado(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        cancelarRef.current()
        return
      }
      if (event.key !== 'Tab') return
      const elementos = dialogoRef.current?.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href]',
      )
      if (!elementos || elementos.length === 0) return
      const primero = elementos[0]
      const ultimo = elementos[elementos.length - 1]
      if (event.shiftKey && document.activeElement === primero) {
        event.preventDefault()
        ultimo.focus()
      } else if (!event.shiftKey && document.activeElement === ultimo) {
        event.preventDefault()
        primero.focus()
      }
    }

    const overflowAnterior = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', manejarTeclado)
    return () => {
      document.removeEventListener('keydown', manejarTeclado)
      document.body.style.overflow = overflowAnterior
      anterior?.focus?.()
    }
  }, [])

  return createPortal(
    <div
      className="dialogo-fondo"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) cancelarRef.current()
      }}
    >
      <div
        className="dialogo"
        role={peligro ? 'alertdialog' : 'dialog'}
        aria-modal="true"
        aria-labelledby="dialogo-titulo"
        aria-describedby={descripcion ? 'dialogo-descripcion' : undefined}
        ref={dialogoRef}
      >
        <h2 id="dialogo-titulo">{titulo}</h2>
        {descripcion && <p id="dialogo-descripcion">{descripcion}</p>}
        {children}
        <div className="dialogo-acciones">
          <button type="button" onClick={() => cancelarRef.current()} ref={cancelarRef}>
            {cancelar}
          </button>
          <button
            type="button"
            className={peligro ? 'dialogo-confirmar-peligro' : undefined}
            onClick={onConfirmar}
            ref={confirmarRef}
          >
            {confirmar}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
