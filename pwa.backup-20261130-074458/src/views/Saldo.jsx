import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { api, fmtFecha, fmtLitros, fmtPuntos } from '../api.js'
import NivelPanel from '../components/NivelPanel.jsx'

const IMG_SALDO = 'https://images.pexels.com/photos/40539387/pexels-photo-40539387.jpeg'
const ETIQUETA_MOV = {
  acumulacion: 'Puntos ganados',
  canje: 'Canje',
  reverso: 'Ajuste',
  ajuste: 'Ajuste',
}
const LIMITE_MOVIMIENTOS = 3

function usePuntosAnimados(destino) {
  const [valor, setValor] = useState(destino)
  const anterior = useRef(destino)

  useEffect(() => {
    const inicio = anterior.current
    anterior.current = destino
    const reducido = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    if (reducido || inicio === destino) {
      setValor(destino)
      return undefined
    }

    let marco
    const comienzo = performance.now()
    const duracion = 650

    function paso(ahora) {
      const t = Math.min(1, (ahora - comienzo) / duracion)
      const avance = 1 - Math.pow(1 - t, 3)
      setValor(Math.round(inicio + (destino - inicio) * avance))
      if (t < 1) marco = requestAnimationFrame(paso)
    }

    marco = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(marco)
  }, [destino])

  return valor
}

function Flecha() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function Saldo({ cliente, refrescar, onNavegar }) {
  const [imgFallida, setImgFallida] = useState(false)
  const [imgPremioFallida, setImgPremioFallida] = useState(false)
  const [movs, setMovs] = useState([])
  const [premios, setPremios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [actualizando, setActualizando] = useState(false)
  const [aviso, setAviso] = useState('')

  const puntos = Number(cliente?.puntos) || 0
  const puntosVisibles = usePuntosAnimados(puntos)

  const cargarResumen = useCallback(async () => {
    setCargando(true)
    setError('')
    const [respMovs, respCatalogo] = await Promise.allSettled([
      api(`/clientes/me/movimientos?limite=${LIMITE_MOVIMIENTOS}`),
      api('/catalogo'),
    ])

    setMovs(respMovs.status === 'fulfilled' ? (respMovs.value || []).slice(0, LIMITE_MOVIMIENTOS) : [])
    setPremios(respCatalogo.status === 'fulfilled' ? respCatalogo.value?.premios || [] : [])

    if (respMovs.status === 'rejected' || respCatalogo.status === 'rejected') {
      setError('No pudimos cargar parte del resumen. Puedes intentarlo de nuevo.')
    }
    setCargando(false)
  }, [])

  useEffect(() => {
    cargarResumen()
  }, [cargarResumen])

  useEffect(() => {
    if (!aviso) return undefined
    const temporizador = setTimeout(() => setAviso(''), 3200)
    return () => clearTimeout(temporizador)
  }, [aviso])

  async function actualizar() {
    setActualizando(true)
    setAviso('')
    try {
      await refrescar?.()
      await cargarResumen()
      setAviso('Saldo actualizado')
    } catch (e) {
      setAviso(e.message || 'No se pudo actualizar el saldo')
    } finally {
      setActualizando(false)
    }
  }

  const premio = useMemo(() => {
    const disponibles = premios
      .filter((p) => Number(p.codigos_disponibles) > 0 && Number(p.costo_puntos) > 0)
      .sort((a, b) => Number(a.costo_puntos) - Number(b.costo_puntos))
    if (disponibles.length === 0) return null
    return disponibles.find((p) => Number(p.costo_puntos) > puntos) || disponibles[0]
  }, [premios, puntos])

  const consumo = Number(cliente?.consumo_mes) || 0
  const consumoAnterior = Number(cliente?.consumo_mes_anterior) || 0
  const diferencia = consumo - consumoAnterior
  const comparacion = consumoAnterior > 0
    ? `${diferencia >= 0 ? '+' : '-'}${fmtLitros(Math.abs(diferencia))} L`
    : 'Sin dato anterior'

  const costoPremio = Number(premio?.costo_puntos) || 0
  const faltanPremio = Math.max(0, costoPremio - puntos)
  const listoPremio = Boolean(premio) && faltanPremio === 0
  const avancePremio = costoPremio > 0 ? Math.min(100, Math.round((puntos / costoPremio) * 100)) : 100

  return (
    <div className="inicio inicio-dashboard">
      <header className="inicio-cabecera">
        <div className="inicio-titulo">
          <h2>Tu resumen</h2>
          <p className="muted">Saldo, nivel y movimientos recientes de tu cuenta G-MAX.</p>
        </div>

        <dl className="inicio-datos">
          <div className="inicio-metrica">
            <dt>Consumo este mes</dt>
            <dd className="dato-mono">{fmtLitros(consumo)} <span>L</span></dd>
          </div>
          <div className="inicio-metrica">
            <dt>Mes anterior</dt>
            <dd className="dato-mono">{fmtLitros(consumoAnterior)} <span>L</span></dd>
          </div>
          <div className="inicio-metrica inicio-metrica--tendencia">
            <dt>Comparativa</dt>
            <dd className="dato-mono">{comparacion}</dd>
          </div>
        </dl>
      </header>

      <section className="inicio-principal" aria-label="Saldo y nivel">
        <div className={`saldo-heroe${imgFallida ? ' sin-imagen' : ''}`}>
          <div className="saldo">
            <span className="saldo-marca">Programa G-MAX</span>
            <span className="saldo-v" aria-hidden="true">{fmtPuntos(puntosVisibles)}</span>
            <span className="sr-only">{fmtPuntos(puntos)} puntos disponibles</span>
            <span className="saldo-t">puntos disponibles</span>
            <span
              className={aviso ? 'saldo-estado saldo-estado--visible' : 'saldo-estado'}
              role={aviso ? 'status' : undefined}
              aria-live={aviso ? 'polite' : undefined}
              aria-hidden={aviso ? undefined : 'true'}
            >
              {aviso || 'Saldo actualizado'}
            </span>
          </div>
          {!imgFallida && (
            <div className="saldo-img-wrap">
              <img
                className="saldo-img"
                src={IMG_SALDO}
                alt=""
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setImgFallida(true)}
              />
            </div>
          )}
        </div>

        <NivelPanel cliente={cliente} />
      </section>

      {error && (
        <p className="error inicio-error" role="alert">
          {error}
          <button type="button" className="error-accion" onClick={cargarResumen}>
            Reintentar
          </button>
        </p>
      )}

      <div className="inicio-grid">
        <section className="panel panel-lectura inicio-actividad">
          <div className="tarjeta-cabecera">
            <h3>Movimientos recientes</h3>
            <button type="button" className="enlace" onClick={() => onNavegar?.('historial')}>
              Ver historial <Flecha />
            </button>
          </div>

          {cargando ? (
            <ul className="mov-list esqueleto" aria-busy="true" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <li key={i} className="mov-row">
                  <span className="esq-linea esq-titulo" />
                  <span className="esq-linea" style={{ width: '3.5rem' }} />
                </li>
              ))}
            </ul>
          ) : movs.length > 0 ? (
            <ul className="mov-list" aria-busy="false">
              {movs.map((m) => (
                <li key={m.id} className="mov-row">
                  <div className="lista-info">
                    <strong>{ETIQUETA_MOV[m.tipo] || m.tipo}</strong>
                    <span className="muted">{m.motivo || m.referencia || ''}</span>
                    <span className="muted fecha">{fmtFecha(m.created_at)}</span>
                  </div>
                  <span className={`delta ${m.cantidad < 0 ? 'neg' : 'pos'}`}>
                    {m.cantidad > 0 ? '+' : ''}{m.cantidad}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="inicio-vacio">Todavía no tienes movimientos.</p>
          )}
        </section>

        <section className="panel panel-lectura inicio-recompensa">
          <div className="tarjeta-cabecera">
            <h3>Próxima recompensa</h3>
            <button type="button" className="enlace" onClick={() => onNavegar?.('recompensas')}>
              Ver todas <Flecha />
            </button>
          </div>

          {cargando ? (
            <div className="esqueleto" aria-busy="true" aria-hidden="true">
              <span className="esq-linea esq-titulo" />
              <span className="esq-linea" />
              <span className="esq-barra" />
            </div>
          ) : premio ? (
            <div className="premio-mini">
              <div className="premio-mini-media">
                {premio.imagen && !imgPremioFallida ? (
                  <img
                    src={premio.imagen}
                    alt=""
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setImgPremioFallida(true)}
                  />
                ) : (
                  <span className="premio-mini-media-vacia" aria-hidden="true" />
                )}
              </div>
              <div className="premio-mini-cuerpo">
                <h4>{premio.nombre}</h4>
                {premio.descripcion && <p className="muted">{premio.descripcion}</p>}
                <div className="premio-mini-coste">
                  <strong className="dato-mono">{fmtPuntos(costoPremio)}</strong>
                  <span>pts</span>
                </div>
                <div
                  className="medidor"
                  role="progressbar"
                  aria-valuemin="0"
                  aria-valuemax={costoPremio}
                  aria-valuenow={Math.min(puntos, costoPremio)}
                  aria-valuetext={`${fmtPuntos(puntos)} de ${fmtPuntos(costoPremio)} puntos`}
                >
                  <span className="nivel" style={{ width: `${avancePremio}%` }} />
                </div>
                <div className="premio-mini-pie">
                  <span className={listoPremio ? 'premio-estado listo' : 'premio-estado'}>
                    {listoPremio ? 'Listo para canjear' : `Te faltan ${fmtPuntos(faltanPremio)} pts`}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <p className="inicio-vacio">No hay recompensas disponibles por ahora.</p>
          )}
        </section>
      </div>

      <section className="panel panel-lectura inicio-acciones">
        <div>
          <h3>Tu siguiente paso</h3>
          <p className="muted">Actualiza tu saldo, revisa tus canjes o consulta tus datos.</p>
        </div>
        <div className="acciones-rapidas">
          <button type="button" className="primario" onClick={actualizar} disabled={actualizando}>
            {actualizando ? 'Actualizando...' : 'Actualizar saldo'}
          </button>
          <button type="button" className="secundario" onClick={() => onNavegar?.('recompensas')}>
            Ver recompensas
          </button>
          <button type="button" className="secundario" onClick={() => onNavegar?.('datos')}>
            Mis datos
          </button>
        </div>
      </section>
    </div>
  )
}
