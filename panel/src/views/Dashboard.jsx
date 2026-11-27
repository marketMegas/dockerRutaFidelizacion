import { useEffect, useState } from 'react'
import { api } from '../api.js'

const nf = new Intl.NumberFormat('es-CO')
const nf1 = new Intl.NumberFormat('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const nf2 = new Intl.NumberFormat('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const nfMoneda = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
})
const nfPct = new Intl.NumberFormat('es-CO', { style: 'percent', maximumFractionDigits: 0 })
const fmtDia = new Intl.DateTimeFormat('es-CO', { day: '2-digit', month: 'short', timeZone: 'UTC' })
const fmtHora = new Intl.DateTimeFormat('es-CO', { hour: '2-digit', minute: '2-digit' })
const RANGOS = [7, 14, 30]

function num(valor) {
  return nf.format(Number(valor) || 0)
}

function litros(valor) {
  return `${nf1.format(Number(valor) || 0)} L`
}

function claveUTC(diasAtras) {
  const hoy = new Date()
  return new Date(
    Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth(), hoy.getUTCDate() - diasAtras),
  )
    .toISOString()
    .slice(0, 10)
}

function serieCompleta(filas, totalDias) {
  const porDia = new Map(filas.map((fila) => [fila.dia, fila]))
  return Array.from({ length: totalDias }, (_, i) => {
    const dia = claveUTC(totalDias - 1 - i)
    return porDia.get(dia) || { dia, cantidad: 0, litros: 0, monto: 0, puntos: 0 }
  })
}

function total(serie, campo) {
  return serie.reduce((acc, fila) => acc + (Number(fila[campo]) || 0), 0)
}

function delta(actual, anterior) {
  if (!anterior) return null
  return (actual - anterior) / anterior
}

function textoDelta(valor) {
  if (valor === null || !Number.isFinite(valor)) return 'Sin comparación'
  return `${valor >= 0 ? '+' : ''}${nfPct.format(valor)} vs periodo anterior`
}

function estadoDelta(valor) {
  if (valor === null || !Number.isFinite(valor)) return 'delta neutro'
  return valor >= 0 ? 'delta positivo' : 'delta negativo'
}

function rangoInicial() {
  const valor = Number(new URLSearchParams(window.location.search).get('dias'))
  return RANGOS.includes(valor) ? valor : 14
}

export default function Dashboard({ onVerClientes }) {
  const [dias, setDias] = useState(rangoInicial)
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  const [refresco, setRefresco] = useState(0)
  const [actualizado, setActualizado] = useState(null)
  const [diaSeleccionado, setDiaSeleccionado] = useState(null)

  useEffect(() => {
    const url = new URL(window.location.href)
    if (dias === 14) url.searchParams.delete('dias')
    else url.searchParams.set('dias', String(dias))
    window.history.replaceState(null, '', url)
  }, [dias])

  useEffect(() => {
    let cancelado = false
    setCargando(true)
    setError('')
    Promise.all([api('/admin/resumen'), api(`/admin/ventas?dias=${dias * 2}`)])
      .then(([resumen, ventas]) => {
        if (cancelado) return
        setDatos({ resumen, ventas })
        setActualizado(new Date())
        setDiaSeleccionado(null)
      })
      .catch((e) => {
        if (!cancelado) setError(e.message)
      })
      .finally(() => {
        if (!cancelado) setCargando(false)
      })
    return () => {
      cancelado = true
    }
  }, [dias, refresco])

  if (error && !datos) return <p className="error" role="alert">{error}</p>
  if (!datos) return <p className="muted">Cargando…</p>

  const { resumen } = datos
  const niveles = resumen.niveles || []
  const maxClientes = Math.max(1, ...niveles.map((n) => Number(n.clientes) || 0))
  const completa = serieCompleta(datos.ventas || [], dias * 2)
  const actuales = completa.slice(dias)
  const anteriores = completa.slice(0, dias)
  const actual = {
    cantidad: total(actuales, 'cantidad'),
    litros: total(actuales, 'litros'),
    monto: total(actuales, 'monto'),
    puntos: total(actuales, 'puntos'),
  }
  const anterior = {
    cantidad: total(anteriores, 'cantidad'),
    litros: total(anteriores, 'litros'),
    monto: total(anteriores, 'monto'),
    puntos: total(anteriores, 'puntos'),
  }
  const pico = actuales.reduce(
    (mejor, fila) => (fila.litros > (mejor?.litros ?? -1) ? fila : mejor),
    actuales[0],
  )
  const maxLitros = Math.max(1, ...actuales.map((fila) => fila.litros))
  const seleccionada = diaSeleccionado
    ? actuales.find((fila) => fila.dia === diaSeleccionado)
    : null

  const lecturas = [
    {
      titulo: 'Ventas hoy',
      valor: num(resumen.ventas_hoy.cantidad),
      detalle: `${litros(resumen.ventas_hoy.litros)} registrados`,
      principal: true,
    },
    {
      titulo: 'Ventas del mes',
      valor: num(resumen.ventas_mes.cantidad),
      detalle: `${litros(resumen.ventas_mes.litros)} acumulados`,
    },
    {
      titulo: 'Puntos en circulación',
      valor: num(resumen.puntos_activos),
      detalle: 'saldo disponible',
    },
    {
      titulo: 'Puntos del mes',
      valor: num(resumen.puntos_acumulados_mes),
      detalle: `${num(resumen.puntos_canjeados_mes)} canjeados`,
    },
    {
      titulo: 'Clientes',
      valor: num(resumen.total_clientes),
      detalle: `${num(resumen.clientes_nuevos_mes)} nuevos este mes`,
      accion: (
        <button type="button" className="lectura-accion" onClick={() => onVerClientes?.('')}>
          Ver clientes
        </button>
      ),
    },
    {
      titulo: 'Códigos entregados',
      valor: num(resumen.codigos_entregados),
      detalle: `${num(resumen.codigos_disponibles)} disponibles`,
    },
  ]

  const exploraciones = [
    {
      titulo: `Ventas en ${dias} días`,
      valor: num(actual.cantidad),
      detalle: `${litros(actual.litros)} · ${nfMoneda.format(actual.monto)}`,
      delta: delta(actual.cantidad, anterior.cantidad),
    },
    {
      titulo: 'Litros por día',
      valor: nf1.format(actual.litros / dias),
      detalle: `Pico ${litros(pico?.litros || 0)}`,
      delta: delta(actual.litros, anterior.litros),
    },
    {
      titulo: 'Ticket promedio',
      valor: nfMoneda.format(actual.cantidad ? actual.monto / actual.cantidad : 0),
      detalle: `${num(actual.puntos)} puntos otorgados`,
      delta: delta(actual.monto, anterior.monto),
    },
    {
      titulo: 'Puntos por litro',
      valor: nf2.format(actual.litros ? actual.puntos / actual.litros : 0),
      detalle: 'Ratio del periodo',
      delta: delta(actual.puntos, anterior.puntos),
    },
  ]

  return (
    <div>
      <section className="corte">
        <div className="corte-cabecera">
          <h2>Resumen</h2>
          <div className="corte-estado">
            <span role="status" aria-live="polite">
              {cargando
                ? 'Actualizando…'
                : actualizado
                  ? `Actualizado ${fmtHora.format(actualizado)}`
                  : 'Corte de operación'}
            </span>
            <button
              type="button"
              className="btn-refresco"
              onClick={() => setRefresco((valor) => valor + 1)}
              disabled={cargando}
            >
              {cargando ? 'Actualizando…' : 'Actualizar'}
            </button>
          </div>
        </div>
        <dl className="lecturas">
          {lecturas.map((lectura) => (
            <div
              className={lectura.principal ? 'lectura lectura-principal' : 'lectura'}
              key={lectura.titulo}
            >
              <dt>{lectura.titulo}</dt>
              <dd>{lectura.valor}</dd>
              <p>{lectura.detalle}</p>
              {lectura.accion}
            </div>
          ))}
        </dl>
      </section>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <section className="seccion explorador" aria-labelledby="explorador-titulo">
        <div className="seccion-cabecera">
          <h2 id="explorador-titulo">Explorar ventas</h2>
          <div className="rango-control" role="group" aria-label="Rango de días">
            {RANGOS.map((opcion) => (
              <button
                key={opcion}
                type="button"
                className={opcion === dias ? 'activo' : ''}
                aria-pressed={opcion === dias}
                onClick={() => setDias(opcion)}
                disabled={cargando}
              >
                {opcion} días
              </button>
            ))}
          </div>
        </div>
        <p className="explorador-nota">
          Comparativa contra los {dias} días anteriores · datos reales de la API
        </p>
        <dl className="lecturas lecturas-rango">
          {exploraciones.map((lectura) => (
            <div className="lectura" key={lectura.titulo}>
              <dt>{lectura.titulo}</dt>
              <dd>{lectura.valor}</dd>
              <p>{lectura.detalle}</p>
              <p className={estadoDelta(lectura.delta)}>{textoDelta(lectura.delta)}</p>
            </div>
          ))}
        </dl>
        <div className="grafico" role="group" aria-label={`Litros por día en los últimos ${dias} días`}>
          {actuales.map((fila) => {
            const altura = Math.max(4, (fila.litros / maxLitros) * 100)
            const diaTexto = fmtDia.format(new Date(`${fila.dia}T00:00:00Z`))
            return (
              <button
                key={fila.dia}
                type="button"
                className={seleccionada?.dia === fila.dia ? 'barra-dia seleccionada' : 'barra-dia'}
                onClick={() => setDiaSeleccionado(fila.dia)}
                aria-pressed={seleccionada?.dia === fila.dia}
                aria-label={`${diaTexto}: ${litros(fila.litros)}, ${num(fila.cantidad)} ventas`}
                data-tip={`${diaTexto} · ${litros(fila.litros)}`}
              >
                <span className="barra-dia-fill" style={{ height: `${altura}%` }} />
                <span className="barra-dia-etiqueta" aria-hidden="true">
                  {fila.dia.slice(8)}
                </span>
              </button>
            )
          })}
        </div>
        <div className="dia-detalle" aria-live="polite">
          {seleccionada ? (
            <>
              <strong>{fmtDia.format(new Date(`${seleccionada.dia}T00:00:00Z`))}</strong>
              <span>
                {num(seleccionada.cantidad)} ventas · {litros(seleccionada.litros)} ·{' '}
                {nfMoneda.format(seleccionada.monto)} · {num(seleccionada.puntos)} pts
              </span>
              <button type="button" onClick={() => onVerClientes?.('')}>
                Ver clientes
              </button>
            </>
          ) : (
            <span className="muted">Selecciona una barra para ver el detalle del día.</span>
          )}
        </div>
      </section>

      <section className="seccion">
        <div className="seccion-cabecera">
          <h2>Clientes por nivel</h2>
          <span>Distribución del mes</span>
        </div>
        <ul className="niveles-lista">
          {niveles.map((n) => (
            <li className="nivel-fila" key={n.clave}>
              <span className="nivel-nombre">{n.nombre}</span>
              <div className="nivel-medidor">
                <span style={{ width: `${((Number(n.clientes) || 0) / maxClientes) * 100}%` }} />
              </div>
              <strong>{num(n.clientes)}</strong>
            </li>
          ))}
          {niveles.length === 0 && <li className="muted">Sin niveles configurados</li>}
        </ul>
      </section>
    </div>
  )
}
