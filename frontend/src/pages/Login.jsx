
import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { HOME_POR_ROL } from '../constants.js';
import { ErrorBox } from '../components/Feedback.jsx';

export default function Login() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [modo, setModo] = useState(
    searchParams.get('modo') === 'registro' ? 'registro' : 'login'
  );
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (user) {
    return <Navigate to={HOME_POR_ROL[user.rol] || '/login'} replace />;
  }

  const submit = async (e) => {
    e.preventDefault();

    if (busy) return;

    setBusy(true);
    setError('');

    try {
      const usuario = modo === 'login'
        ? await login(email, password)
        : await register({ nombre, email, password });

      navigate(HOME_POR_ROL[usuario.rol] || '/panel', {
        replace: true,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const cambiarModo = (nuevoModo) => {
    setModo(nuevoModo);
    setError('');
    setNombre('');
    setEmail('');
    setPassword('');
  };

  return (
    <div className="auth-page">
      <header className="auth-header">
        <Link to="/" className="brand">
          <span className="welcome-brand__mark" aria-hidden="true">Z</span>
          <span>Ziven <em>Incidentes</em></span>
        </Link>
        <Link className="auth-header__back" to="/">Volver al inicio <span aria-hidden="true">↗</span></Link>
      </header>

      <main className="auth-content">
        <section className="auth-intro">
          <p className="eyebrow">TU ESPACIO DE ATENCIÓN</p>
          <h1>{modo === 'login' ? 'Qué bueno verte de nuevo.' : 'Empecemos por escucharte.'}</h1>
          <p>
            {modo === 'login'
              ? 'Accede para consultar tus reportes y seguir cada actualización.'
              : 'Crea tu cuenta para reportar incidencias y acompañar su solución.'}
          </p>
          <Link to="/" className="welcome-inline-link">Conoce cómo funciona <span aria-hidden="true">↗</span></Link>
        </section>

        <form onSubmit={submit} className="form card auth-form">
          <div className="auth-form__heading">
            <p className="eyebrow">{modo === 'login' ? 'INICIO DE SESIÓN' : 'REGISTRO'}</p>
            <h2>{modo === 'login' ? 'Inicia sesión' : 'Crea tu cuenta'}</h2>
          </div>

          {modo === 'registro' && (
            <label>
              Nombre completo
              <input
                type="text"
                required
                maxLength={100}
                autoComplete="name"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
              />
            </label>
          )}

          <label>
            Correo
            <input
              type="email"
              required
              maxLength={150}
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label>
            Contraseña
            <input
              type="password"
              required
              minLength={modo === 'registro' ? 8 : undefined}
              maxLength={128}
              autoComplete={modo === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          <ErrorBox message={error} />

          <button className="btn" disabled={busy}>
            {busy
              ? 'Procesando…'
              : modo === 'login'
                ? 'Iniciar sesión'
                : 'Crear cuenta'}
          </button>

          <p className="muted">
            {modo === 'login'
              ? '¿No tienes una cuenta?'
              : '¿Ya tienes una cuenta?'}
            {' '}
            <button
              type="button"
              className="btn-link"
              disabled={busy}
              onClick={() => cambiarModo(
                modo === 'login' ? 'registro' : 'login'
              )}
            >
              {modo === 'login' ? 'Regístrate' : 'Inicia sesión'}
            </button>
          </p>
        </form>
      </main>

      <footer className="auth-footer">
        <span>Ziven Incidentes</span>
        <span>Un reporte a la vez. Un entorno mejor para todos.</span>
      </footer>
    </div>
  );
}
