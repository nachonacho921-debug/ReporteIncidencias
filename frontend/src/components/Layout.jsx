import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { HOME_POR_ROL, ROLES, cap } from '../constants.js';

export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="app-shell">
      <aside className="app-rail">
        <header className="app-rail__header">
          <Link to={HOME_POR_ROL[user.rol]} className="brand">
            <span className="welcome-brand__mark" aria-hidden="true">Z</span>
            <span>Ziven <em>Incidentes</em></span>
          </Link>
          <p className="eyebrow">CENTRO DE ATENCIÓN</p>
        </header>

        <nav className="app-rail__nav" aria-label="Navegación del panel">
          <Link to={HOME_POR_ROL[user.rol]} className="app-rail__nav-link">
            <span aria-hidden="true">↗</span> Mi panel
          </Link>
          {user.rol === ROLES.REPORTANTE && (
            <a className="app-rail__nav-link" href="#reportar">
              <span aria-hidden="true">＋</span> Reportar incidencia
            </a>
          )}
          {user.rol === ROLES.ADMIN && (
            <a className="app-rail__nav-link" href="#incidencias">
              <span aria-hidden="true">＋</span> Incidencias
            </a>
          )}
        </nav>

        <div className="app-rail__profile">
          <p className="eyebrow">CUENTA</p>
          <div className="app-rail__identity">
            <span className="app-rail__avatar" aria-hidden="true">
              {String(user.nombre || 'U').charAt(0).toUpperCase()}
            </span>
            <div className="app-rail__identity-copy">
              <strong>{user.nombre}</strong>
              <span>{cap(user.rol)}</span>
            </div>
          </div>
        </div>

        <footer className="app-rail__footer">
          <button className="link" type="button" onClick={logout}>
            <span>Cerrar sesión</span><span aria-hidden="true">↗</span>
          </button>
          <span>Una comunidad que se escucha.</span>
        </footer>
      </aside>

      <main className="app-main">
        <div className="app-main__content"><Outlet /></div>
        <footer className="app-main__footer">
          <span>Ziven Incidentes</span>
          <span>Reportar es el primer paso para mejorar.</span>
        </footer>
      </main>
    </div>
  );
}
