
import { exigirCuerpo, validationError } from './common.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarLogin(req, res, next) {
  try {
    const body = exigirCuerpo(req);
    const errores = [];

    const email = typeof body.email === 'string'
      ? body.email.trim().toLowerCase()
      : '';

    if (!email) {
      errores.push({ campo: 'email', mensaje: 'Es obligatorio' });
    } else if (email.length > 150 || !EMAIL_RE.test(email)) {
      errores.push({ campo: 'email', mensaje: 'Formato de correo inválido' });
    }

    const password = body.password;

    if (typeof password !== 'string' || password.length === 0) {
      errores.push({ campo: 'password', mensaje: 'Es obligatoria' });
    } else if (password.length > 128) {
      errores.push({ campo: 'password', mensaje: 'Demasiado larga' });
    }

    if (errores.length) throw validationError(errores);

    req.body = { email, password };
    next();
  } catch (err) {
    next(err);
  }
}

export function validarRegistro(req, res, next) {
  try {
    const body = exigirCuerpo(req);
    const errores = [];

    const nombre = typeof body.nombre === 'string'
      ? body.nombre.trim()
      : '';

    const email = typeof body.email === 'string'
      ? body.email.trim().toLowerCase()
      : '';

    const password = body.password;

    if (!nombre) {
      errores.push({ campo: 'nombre', mensaje: 'Es obligatorio' });
    } else if (nombre.length > 100) {
      errores.push({ campo: 'nombre', mensaje: 'Máximo 100 caracteres' });
    }

    if (!email) {
      errores.push({ campo: 'email', mensaje: 'Es obligatorio' });
    } else if (email.length > 150 || !EMAIL_RE.test(email)) {
      errores.push({ campo: 'email', mensaje: 'Formato de correo inválido' });
    }

    if (typeof password !== 'string' || password.length < 8) {
      errores.push({
        campo: 'password',
        mensaje: 'Debe tener al menos 8 caracteres',
      });
    } else if (password.length > 128) {
      errores.push({
        campo: 'password',
        mensaje: 'Máximo 128 caracteres',
      });
    }

    if (errores.length) throw validationError(errores);

    // No se acepta ningún rol enviado por el frontend.
    req.body = { nombre, email, password };

    next();
  } catch (err) {
    next(err);
  }
}
