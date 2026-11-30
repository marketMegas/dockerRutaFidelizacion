import { useState } from 'react'
import { fmtPuntos } from '../api.js'
import NivelPanel from '../components/NivelPanel.jsx'

const IMG_SALDO = 'https://images.pexels.com/photos/40539387/pexels-photo-40539387.jpeg'

export default function Saldo({ cliente, refrescar, onNavegar }) {
  const [imgFallida, setImgFallida] = useState(false)

  return (
    <div className="inicio">
      <header className="cabecera-seccion">
        <span className="seccion-eyebrow">Programa G-MAX</span>
        <h2>Mi saldo</h2>
        <p className="muted">Tu saldo se actualiza con cada carga registrada en la estación.</p>
      </header>

      <div className="saldo-heroe figura-datos">
        <div className="saldo">
          <span className="saldo-v">{fmtPuntos(cliente?.puntos)}</span>
          <span className="saldo-t">puntos disponibles</span>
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

      <div className="saldo-resumen">
        <NivelPanel cliente={cliente} />

        <div className="panel panel-lectura">
          <p className="muted">
            Cada litro que cargas suma puntos y tu nivel del mes los multiplica. Canjea en
            Recompensas y recibe un código para reclamar tu premio en los comercios aliados.
          </p>
          <div className="saldo-acciones">
            <button className="primario" onClick={refrescar}>
              Actualizar saldo
            </button>
            <button type="button" className="secundario" onClick={() => onNavegar?.('recompensas')}>
              Ver recompensas
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
