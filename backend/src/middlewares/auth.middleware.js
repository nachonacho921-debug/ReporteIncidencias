import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { findUserById } from '../services/auth.service.js';

/**
 * Verifica el JWT y carga req.user desde la base de datos.
 * El rol SIEMPRE se toma de la BD, no del token, para que un cambio de rol
 * o la eliminación de un usuario tenga efecto inmediato.
 */
export const authenticate = asyncHandler(async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new AppError(401, 'Token de autenticación requerido', { code: 'TOKEN_REQUERIDO' });
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch (err) {
    const expirado = err.name === 'TokenExpiredError';
    throw new AppError(401, expirado ? 'El token ha expirado' : 'Token inválido', {
      code: expirado ? 'TOKEN_EXPIRADO' : 'TOKEN_INVALIDO',
    });
  }

  const user = await findUserById(Number(payload.sub));
  if (!user) {
    throw new AppError(401, 'El usuario del token ya no existe', { code: 'TOKEN_INVALIDO' });
  }

  req.user = user;
  next();
});
