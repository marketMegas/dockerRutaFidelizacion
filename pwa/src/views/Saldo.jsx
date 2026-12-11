import { useState } from 'react'
import { fmtPuntos } from '../api.js'
import NivelPanel from '../components/NivelPanel.jsx'

const IMG_SALDO = 'https://images.pexels.com/photos/40539387/pexels-photo-40539387.jpeg'

export default function Saldo({ cliente, refrescar, onNavegar }) {
  const [imgFallida, setImgFallida] = useState(false)

  return (
    <div className="inicio">
      <header className="cabecera-seccion inicio-cabecera">
        <span className="seccion-eyebrow">Programa G-MAX</span>
        <h2>Inicio</h2>
        <p className="muted">Tu saldo, nivel y progreso del mes en un solo lugar.</p>
      </header>

      <section className="inicio-heroe figura-datos" aria-label="Resumen de puntos">
        <div className="inicio-saldo-marco">
          <div className="saldo inicio-saldo">
            <div className="inicio-saldo-contenido">
              <div className="inicio-saldo-top inicio-saldo-brand">
                <img className="inicio-saldo-logo" src="/logoWhit.png" alt="" />
                <span className="inicio-saldo-titular">
                  {cliente?.nombre?.trim() || 'Cliente G-MAX'}
                </span>
              </div>
              <div className="inicio-saldo-lectura">
                <p className="inicio-saldo-etiqueta">Puntos disponibles</p>
                <div className="inicio-saldo-valor">
                  <p className="saldo-v">{fmtPuntos(cliente?.puntos)}</p>
                  <span className="saldo-v-unit">pts</span>
                </div>
                <span className="inicio-saldo-marca inicio-saldo-club">CLUB G-MAX</span>
              </div>
              <div className="inicio-saldo-pie">
                <p className="inicio-saldo-status">Listos para canjear en recompensas</p>
              </div>
            </div>
          </div>
        </div>

        {!imgFallida && (
          <div className="saldo-img-wrap inicio-heroe-media">
            <img
              className="saldo-img"
              src={IMG_SALDO}
              alt=""
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgFallida(true)}
            />
            <span className="inicio-heroe-media-tag">Club G-MAX</span>
          </div>
        )}

      </section>

      <div className="saldo-resumen inicio-resumen">
        <NivelPanel cliente={cliente} />

        <section
          className="panel panel-lectura inicio-acciones-panel inicio-siguiente-paso"
          aria-labelledby="inicio-siguiente-paso-titulo"
        >
          <div className="inicio-acciones-header">
            <div className="inicio-acciones-titulares">
              <p className="inicio-acciones-kicker">Siguiente paso</p>
              <h3 className="inicio-acciones-titulo" id="inicio-siguiente-paso-titulo">
                Canjea puntos por premios
              </h3>
            </div>
          </div>
          <p className="inicio-acciones-texto">
            Cada litro que cargas suma puntos y tu nivel del mes los multiplica. Canjea en
            Recompensas y recibe un código para reclamar tu premio en los comercios aliados.
          </p>
          <div className="saldo-acciones">
            <button type="button" className="inicio-actualizar" onClick={refrescar}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12a9 9 0 0 1 15.5-6.3L21 8" />
                <path d="M21 3v5h-5" />
                <path d="M21 12a9 9 0 0 1-15.5 6.3L3 16" />
                <path d="M3 21v-5h5" />
              </svg>
              <span>Actualizar saldo</span>
            </button>
            <button type="button" className="primario" onClick={() => onNavegar?.('recompensas')}>
              Ver recompensas
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
