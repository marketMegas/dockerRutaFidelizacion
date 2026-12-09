import { useState } from 'react'
import { fmtLitros, fmtPuntos } from '../api.js'
import NivelPanel from '../components/NivelPanel.jsx'

const IMG_SALDO = 'https://images.pexels.com/photos/40539387/pexels-photo-40539387.jpeg'

function fmtMult(valor) {
  return (Number(valor) || 1).toLocaleString('es-CO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export default function Saldo({ cliente, refrescar, onNavegar }) {
  const [imgFallida, setImgFallida] = useState(false)
  const nivel = cliente?.nivel
  const multiplicador = Number(cliente?.multiplicador) || 1
  const consumoMes = Number(cliente?.consumo_mes) || 0

  return (
    <div className="inicio">
      <header className="cabecera-seccion inicio-cabecera">
        <span className="seccion-eyebrow">Programa G-MAX</span>
        <h2>Inicio</h2>
        <p className="muted">Tu saldo, nivel y progreso del mes en un solo lugar.</p>
      </header>

      <section className="inicio-heroe figura-datos" aria-label="Resumen de puntos">
        <div className="saldo inicio-saldo">
          <div className="inicio-saldo-top">
            <p className="inicio-saldo-etiqueta">Puntos disponibles</p>
            <span className="inicio-saldo-chip">Saldo actual</span>
          </div>
          <div className="inicio-saldo-lectura">
            <p className="saldo-v">{fmtPuntos(cliente?.puntos)}</p>
            <span className="saldo-v-unit">pts</span>
          </div>
          <p className="saldo-t">Listos para canjear en recompensas</p>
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

        <dl className="inicio-metricas" aria-label="Resumen del mes">
          <div className="inicio-metrica">
            <dt>Nivel actual</dt>
            <dd>{nivel?.nombre || '-'}</dd>
          </div>
          <div className="inicio-metrica">
            <dt>Multiplicador</dt>
            <dd>x{fmtMult(multiplicador)}</dd>
          </div>
          <div className="inicio-metrica">
            <dt>Consumo del mes</dt>
            <dd>{fmtLitros(consumoMes)} L</dd>
          </div>
        </dl>
      </section>

      <div className="saldo-resumen inicio-resumen">
        <NivelPanel cliente={cliente} />

        <section className="panel panel-lectura inicio-acciones-panel" aria-label="Acciones rápidas">
          <p className="inicio-acciones-kicker">Siguiente paso</p>
          <p className="inicio-acciones-texto">
            Cada litro que cargas suma puntos y tu nivel del mes los multiplica. Canjea en
            Recompensas y recibe un código para reclamar tu premio en los comercios aliados.
          </p>
          <div className="saldo-acciones">
            <button type="button" className="inicio-actualizar" onClick={refrescar}>
              Actualizar saldo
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
