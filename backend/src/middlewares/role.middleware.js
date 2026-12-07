import { AppError } from '../utils/AppError.js';

/** Autorización por rol. Debe usarse después de `authenticate`. */
export const authorize =
  (...rolesPermitidos) =>
  (req, res, next) => {
    if (!req.user || !rolesPermitidos.includes(req.user.rol)) {
      return next(
        new AppError(403, 'No tienes permisos para realizar esta acción', {
          code: 'PERMISO_DENEGADO',
        }),
      );
    }
    next();
  };
