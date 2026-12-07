import { Link } from 'react-router-dom';

const steps = [
  {
    number: '01',
    title: 'Cuéntanos qué pasa',
    description: 'Describe el problema, dónde ocurre y qué tan urgente es.',
  },
  {
    number: '02',
    title: 'Damos seguimiento',
    description: 'Consulta el estado de tu reporte y las actualizaciones del equipo.',
  },
  {
    number: '03',
    title: 'Cerramos el ciclo',
    description: 'Cada incidencia avanza hasta recibir una respuesta y solución.',
  },
];

export default function Welcome() {
  return (
    <div className="welcome-layout">
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <header className="welcome-aside">
        <Link to="/" className="brand welcome-brand">
          <span className="welcome-brand__mark" aria-hidden="true">Z</span>
          <span>Ziven <em>Incidentes</em></span>
        </Link>

        <div className="welcome-aside__intro">
          <p className="eyebrow">Una comunidad que se escucha</p>
          <h1>Lo que importa, <em>mejora</em> cuando lo reportas.</h1>
          <p>
            Un espacio claro y cercano para reportar incidencias y acompañar su
            solución.
          </p>
        </div>

        <nav className="welcome-nav" aria-label="Navegación principal">
          <a href="#servicio"><span>01</span> El servicio</a>
          <a href="#pasos"><span>02</span> Cómo funciona</a>
          <a href="#compromiso"><span>03</span> Nuestro compromiso</a>
        </nav>

        <div className="welcome-aside__actions">
          <Link className="btn btn-primary" to="/login">Iniciar sesión <span aria-hidden="true">↗</span></Link>
          <Link className="welcome-text-link" to="/login?modo=registro">Crear una cuenta <span aria-hidden="true">→</span></Link>
        </div>

        <p className="welcome-aside__note">Un reporte a la vez. Un entorno mejor para todos.</p>
      </header>

      <main className="welcome-main" id="contenido">
        <section className="welcome-section welcome-overview" id="servicio">
          <p className="eyebrow"><span>01</span> / EL SERVICIO</p>
          <h2>Una buena atención empieza por <em>escuchar</em>.</h2>
          <p className="welcome-lead">
            Ziven reúne en un solo lugar los reportes de la comunidad y el trabajo
            de quienes los resuelven. Sin perder el contexto. Sin dejarte sin
            respuesta.
          </p>
          <Link className="welcome-inline-link" to="/login?modo=registro">
            Reporta tu primera incidencia <span aria-hidden="true">↗</span>
          </Link>
        </section>

        <section className="welcome-section" id="pasos">
          <div className="welcome-section__heading">
            <p className="eyebrow"><span>02</span> / CÓMO FUNCIONA</p>
            <h2>De la primera señal a una solución.</h2>
          </div>
          <ol className="welcome-steps">
            {steps.map((step) => (
              <li key={step.number}>
                <span className="welcome-steps__number">{step.number}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
                <span className="welcome-steps__arrow" aria-hidden="true">↗</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="welcome-section welcome-commitment" id="compromiso">
          <p className="eyebrow"><span>03</span> / NUESTRO COMPROMISO</p>
          <h2>Información clara. Seguimiento visible. Atención con propósito.</h2>
          <p>
            Tu reporte merece cuidado y seguimiento. Puedes volver cuando quieras
            para conocer su estado y mantener la conversación en un mismo lugar.
          </p>
        </section>

        <footer className="welcome-footer">
          <span>© {new Date().getFullYear()} Ziven Incidentes</span>
          <Link to="/login">Entrar a mi espacio <span aria-hidden="true">↗</span></Link>
        </footer>
      </main>
    </div>
  );
}
