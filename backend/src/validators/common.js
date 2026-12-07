import { AppError } from '../utils/AppError.js';

const MAX_INT = 2_147_483_647;

export function validationError(errores) {
  return new AppError(400, 'Datos de entrada inválidos', {
    code: 'VALIDACION',
    details: errores,
  });
}

/** Devuelve un entero positivo o null si el valor no es un ID válido. */
export function parseId(valor) {
  const n = typeof valor === 'string' && /^\d+$/.test(valor.trim()) ? Number(valor) : valor;
  return Number.isInteger(n) && n > 0 && n <= MAX_INT ? n : null;
}

export function validarIdParam(req, res, next) {
  const id = parseId(req.params.id);
  if (id === null) {
    return next(validationError([{ campo: 'id', mensaje: 'Debe ser un entero positivo' }]));
  }
  req.params.id = id;
  next();
}

export function esObjetoPlano(valor) {
  return valor !== null && typeof valor === 'object' && !Array.isArray(valor);
}

export function exigirCuerpo(req) {
  if (!esObjetoPlano(req.body)) {
    throw validationError([{ campo: 'body', mensaje: 'Se esperaba un objeto JSON' }]);
  }
  return req.body;
}
