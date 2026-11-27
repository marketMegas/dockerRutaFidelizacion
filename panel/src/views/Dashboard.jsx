import { useEffect, useState } from 'react'
import { api } from '../api.js'

function num(valor) {
  return (Number(valor) || 0).toLocaleString('es-CO')
}

function litros(valor) {
  return `${(Number(valor) || 0).toFixed(1)} L`
}

export default function Dashboard() {
  const [resumen, setResumen] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/admin/resumen').then(setResumen).catch((e) => setError(e.message))
  }, [])

  if (error) return <p className="error" role="alert">{error}</p>
  if (!resumen) return <p className="muted">Cargando...</p>

  const niveles = resumen.niveles || []
  const maxClientes = Math.max(1, ...niveles.map((n) => Number(n.clientes) || 0))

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
    },
    {
      titulo: 'Códigos entregados',
      valor: num(resumen.codigos_entregados),
      detalle: `${num(resumen.codigos_disponibles)} disponibles`,
    },
  ]

  return (
    <div>
      <section className="corte">
        <div className="corte-cabecera">
          <h2>Resumen</h2>
          <p>Corte de operación · al cargar</p>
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
            </div>
          ))}
        </dl>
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
