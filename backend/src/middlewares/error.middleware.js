import { AppError } from '../utils/AppError.js';
import { env } from '../config/env.js';

export function notFound(req, res, next) {
  next(
    new AppError(404, `Ruta no encontrada: ${req.method} ${req.originalUrl}`, {
      code: 'RUTA_NO_ENCONTRADA',
    }),
  );
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let status = 500;
  let code = 'ERROR_INTERNO';
  let message = 'Error interno del servidor';
  let details;

  if (err instanceof AppError) {
    ({ status, code, message, details } = err);
  } else if (err.type === 'entity.parse.failed') {
    status = 400; code = 'JSON_INVALIDO'; message = 'El cuerpo de la solicitud no es un JSON válido';
  } else if (err.type === 'entity.too.large') {
    status = 413; code = 'CUERPO_DEMASIADO_GRANDE'; message = 'El cuerpo de la solicitud es demasiado grande';
  } else if (err.code === '22P02' || err.code === '22003') {
    status = 400; code = 'VALOR_INVALIDO'; message = 'Uno de los valores enviados no es válido';
  } else if (err.code === '23503') {
    status = 409; code = 'REFERENCIA_INVALIDA'; message = 'El registro hace referencia a datos inexistentes';
  } else if (err.code === '23505') {
    status = 409; code = 'REGISTRO_DUPLICADO'; message = 'Ya existe un registro con esos datos';
  } else if (err.code === '23514') {
    status = 409; code = 'REGLA_DE_NEGOCIO'; message = 'La operación viola una regla de integridad de datos';
  }

  if (status >= 500) console.error(err);

  res.status(status).json({
    ok: false,
    error: {
      code,
      message,
      ...(details ? { details } : {}),
      ...(env.nodeEnv !== 'production' && status >= 500 ? { debug: err.message } : {}),
    },
  });
}
