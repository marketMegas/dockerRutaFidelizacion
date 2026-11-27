const IconoPlaca = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M7 15h.01M17 15h.01M7 9h10" />
  </svg>
)

const IconoCarga = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 22V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" />
    <path d="M3 22h12" />
    <path d="M15 12h2a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 4" />
    <path d="M6 10h6" />
  </svg>
)

const IconoPuntos = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
)

const IconoCanje = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 12v10H4V12" />
    <path d="M2 7h20v5H2z" />
    <path d="M12 22V7" />
    <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
    <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
  </svg>
)

const PASOS = [
  {
    n: 1,
    t: 'Registra tu placa',
    d: 'Entra con la placa de tu vehículo (3 letras y 3 números, ej. ABC123). Si es tu primera vez, pediremos tu número de celular y te enviamos un código así tu cuenta queda creada.',
    icono: IconoPlaca,
  },
  {
    n: 2,
    t: 'Carga G-MAX',
    d: 'Al cargar en la estación, la venta se asocia a tu cuenta con el teléfono o la placa que registraste.',
    icono: IconoCarga,
  },
  {
    n: 3,
    t: 'Suma puntos',
    d: 'Cada litro cargado suma puntos y tu nivel del mes los multiplica. Mientras más litros acumules, más puntos recibes por litro. Revisa tu saldo en Inicio.',
    icono: IconoPuntos,
  },
  {
    n: 4,
    t: 'Canjea y recibe tu código',
    d: 'Cuando tengas puntos suficientes, canjea en Recompensas y recibirás un código de 8 caracteres. Guárdalo o envíalo por WhatsApp: con ese código reclamas tu premio en los comercios aliados.',
    icono: IconoCanje,
  },
]

export default function Funcionamiento() {
  return (
    <div>
      <header className="cabecera-seccion">
        <span className="seccion-eyebrow">Cómo funciona</span>
        <h2>Funcionamiento</h2>
      </header>

      <ol className="pasos">
        {PASOS.map((p) => (
          <li key={p.n}>
            <span className="paso-num" aria-hidden="true">
              <span className="paso-num-badge">{p.n}</span>
              <p.icono />
            </span>
            <div className="lista-info">
              <strong>{p.t}</strong>
              <span className="muted">{p.d}</span>
            </div>
          </li>
        ))}
      </ol>

      <header className="cabecera-seccion">
        <span className="seccion-eyebrow">Del programa</span>
        <h2>Reglas</h2>
      </header>
      <ul className="lista reglas-lista">
        <li>
          <span className="regla-icono" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 15h.01M17 15h.01M7 9h10"/></svg>
          </span>
          <div className="lista-info">
            <strong>Tu placa acumula, tu celular te identifica</strong>
            <span className="muted">Cada vez que cargas con tu placa se acumulan puntos en tu cuenta (tu celular).</span>
          </div>
        </li>
        <li>
          <span className="regla-icono" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>
          </span>
          <div className="lista-info">
            <strong>Tu nivel depende de los litros del mes</strong>
            <span className="muted">Se calcula con los litros del mes anterior y del mes en curso: cuenta el mayor. Al cruzar un umbral, tus siguientes litros suman con el multiplicador nuevo.</span>
          </div>
        </li>
        <li>
          <span className="regla-icono" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
          </span>
          <div className="lista-info">
            <strong>El nivel se mantiene mientras cargues</strong>
            <span className="muted">Para conservar tu nivel el mes siguiente necesitas volver a alcanzar sus litros este mes.</span>
          </div>
        </li>
        <li>
          <span className="regla-icono" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </span>
          <div className="lista-info">
            <strong>Varias placas, una cuenta</strong>
            <span className="muted">Puedes registrar varias placas con el mismo celular y sumar en una sola cuenta.</span>
          </div>
        </li>
        <li>
          <span className="regla-icono" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          </span>
          <div className="lista-info">
            <strong>Cada código se usa una vez</strong>
            <span className="muted">El código que recibes es único y queda asociado a tu cuenta.</span>
          </div>
        </li>
      </ul>
    </div>
  )
}
