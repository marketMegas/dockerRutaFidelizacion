import { fmtLitros } from '../api.js'

function fmtMult(valor) {
  return (Number(valor) || 1).toLocaleString('es-CO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export default function NivelPanel({ cliente }) {
  const niveles = cliente?.niveles ?? []
  const actual = cliente?.nivel
  const siguiente = cliente?.siguiente_nivel
  if (!actual || niveles.length === 0) return null

  const consumo = Number(cliente?.consumo_mes) || 0
  const faltanSubir = Number(cliente?.faltan_para_subir) || 0
  const faltanMantener = Number(cliente?.faltan_para_mantener) || 0
  const multiplicador = Number(cliente?.multiplicador) || 1
  const meta = Number(siguiente?.minimo) || 0
  const pct = siguiente && meta > 0 ? Math.min(100, Math.round((consumo / meta) * 100)) : 100

  return (
    <section className="nivel-panel panel-lectura inicio-nivel" aria-label="Tu nivel del mes">
      <header className="nivel-cabecera">
        <div className="nivel-cabecera-principal">
          <p className="inicio-panel-eyebrow">Progreso mensual</p>
          <p className="nivel-titulo">
            Nivel <span>{actual.nombre}</span>
          </p>
        </div>
        <p className="nivel-mult">
          <strong>×{fmtMult(multiplicador)}</strong>
          <span>puntos por litro</span>
        </p>
      </header>

      <ul className="escalera escalera-ledger" aria-label="Escalera de niveles">
        {niveles.map((n) => {
          const estado =
            Number(n.minimo) === Number(actual.minimo)
              ? 'actual'
              : Number(n.minimo) < Number(actual.minimo)
                ? 'pasado'
                : 'futuro'
          return (
            <li key={n.clave} className={`peldano ${estado}`}>
              <span className="peldano-nombre">{n.nombre}</span>
              <span className="peldano-litros">{fmtLitros(n.minimo)} L</span>
              <span className="peldano-mult">×{fmtMult(n.multiplicador)}</span>
            </li>
          )
        })}
      </ul>

      <div className="nivel-avance">
        <div className="nivel-avance-cabecera">
          <p className="nivel-avance-titulo">{siguiente ? 'Avance al siguiente nivel' : 'Nivel máximo alcanzado'}</p>
          <p className="nivel-avance-valor">
            <strong>{fmtLitros(consumo)} L</strong>
            {siguiente ? <span> / {fmtLitros(meta)} L</span> : <span> este mes</span>}
          </p>
        </div>

        {siguiente ? (
          <div
            className="medidor"
            role="progressbar"
            aria-valuemin="0"
            aria-valuemax={meta}
            aria-valuenow={Math.min(consumo, meta)}
            aria-label={`${fmtLitros(consumo)} de ${fmtLitros(meta)} litros para ${siguiente.nombre}`}
            aria-valuetext={`${fmtLitros(consumo)} de ${fmtLitros(meta)} litros`}
          >
            <span className="nivel" style={{ width: `${pct}%` }} />
          </div>
        ) : (
          <div className="medidor" aria-hidden="true" aria-valuetext="Nivel máximo">
            <span className="nivel" style={{ width: '100%' }} />
          </div>
        )}

        <div className="nivel-pie">
          <span>
            <strong>{fmtLitros(consumo)} L</strong> acumulados este mes
          </span>
          {siguiente ? (
            <span>
              {faltanSubir > 0 ? (
                <>
                  Faltan <strong>{fmtLitros(faltanSubir)} L</strong> para {siguiente.nombre}
                </>
              ) : (
                <>Ya alcanzaste el consumo de {siguiente.nombre}</>
              )}
            </span>
          ) : (
            <span>Estás en el nivel más alto</span>
          )}
        </div>
      </div>

      {faltanMantener > 0 && (
        <p className="nivel-nota">
          Para mantener {actual.nombre} el próximo mes te faltan{' '}
          <strong>{fmtLitros(faltanMantener)} L</strong> este mes.
        </p>
      )}
    </section>
  )
}
