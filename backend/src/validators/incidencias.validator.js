import { CATEGORIAS, PRIORIDADES, FLUJO_ESTADOS } from '../config/constants.js';
import { exigirCuerpo, parseId, validationError } from './common.js';

function texto(body, campo, min, max, errores) {
  const v = body[campo];
  if (v === undefined || v === null || (typeof v === 'string' && v.trim() === '')) {
    errores.push({ campo, mensaje: 'Es obligatorio' });
    return undefined;
  }
  if (typeof v !== 'string') {
    errores.push({ campo, mensaje: 'Debe ser texto' });
    return undefined;
  }
  const t = v.trim();
  if (t.length < min || t.length > max) {
    errores.push({ campo, mensaje: `Debe tener entre ${min} y ${max} caracteres` });
  }
  return t;
}

function opcion(body, campo, validas, errores) {
  const v = body[campo];
  if (v === undefined || v === null || v === '') {
    errores.push({ campo, mensaje: 'Es obligatorio' });
    return undefined;
  }
  if (typeof v !== 'string' || !validas.includes(v)) {
    errores.push({ campo, mensaje: `Valor inválido. Permitidos: ${validas.join(', ')}` });
    return undefined;
  }
  return v;
}

/** POST /api/incidencias — solo se leen los campos permitidos (evita mass assignment). */
export function validarCrearIncidencia(req, res, next) {
  try {
    const body = exigirCuerpo(req);
    const errores = [];
    const data = {
      titulo: texto(body, 'titulo', 5, 150, errores),
      descripcion: texto(body, 'descripcion', 10, 2000, errores),
      ubicacion: texto(body, 'ubicacion', 3, 150, errores),
      categoria: opcion(body, 'categoria', CATEGORIAS, errores),
      prioridad: opcion(body, 'prioridad', PRIORIDADES, errores),
    };
    if (errores.length) throw validationError(errores);
    req.body = data;
    next();
  } catch (err) {
    next(err);
  }
}

/** PATCH /api/incidencias/:id/asignar */
export function validarAsignar(req, res, next) {
  try {
    const body = exigirCuerpo(req);
    const tecnicoId = parseId(body.tecnico_id);
    if (tecnicoId === null) {
      throw validationError([
        { campo: 'tecnico_id', mensaje: 'Es obligatorio y debe ser un entero positivo' },
      ]);
    }
    req.body = { tecnico_id: tecnicoId };
    next();
  } catch (err) {
    next(err);
  }
}

/** PATCH /api/incidencias/:id/estado */
export function validarEstado(req, res, next) {
  try {
    const body = exigirCuerpo(req);
    const errores = [];
    const estado = opcion(body, 'estado', FLUJO_ESTADOS, errores);
    if (errores.length) throw validationError(errores);
    req.body = { estado };
    next();
  } catch (err) {
    next(err);
  }
}

/** Query string de los listados: filtros opcionales + paginación. Resultado en req.filtros */
export function validarListado(req, res, next) {
  const q = req.query;
  const errores = [];
  const filtros = {};

  const enumerado = (campo, validas) => {
    if (q[campo] === undefined) return;
    if (typeof q[campo] !== 'string' || !validas.includes(q[campo])) {
      errores.push({ campo, mensaje: `Valor inválido. Permitidos: ${validas.join(', ')}` });
    } else filtros[campo] = q[campo];
  };
  enumerado('estado', FLUJO_ESTADOS);
  enumerado('prioridad', PRIORIDADES);
  enumerado('categoria', CATEGORIAS);

  if (q.tecnico_id !== undefined) {
    const id = parseId(q.tecnico_id);
    if (id === null) errores.push({ campo: 'tecnico_id', mensaje: 'Debe ser un entero positivo' });
    else filtros.tecnico_id = id;
  }

  filtros.page = 1;
  if (q.page !== undefined) {
    const p = parseId(q.page);
    if (p === null) errores.push({ campo: 'page', mensaje: 'Debe ser un entero positivo' });
    else filtros.page = p;
  }

  filtros.limit = 20;
  if (q.limit !== undefined) {
    const l = parseId(q.limit);
    if (l === null || l > 100) errores.push({ campo: 'limit', mensaje: 'Debe estar entre 1 y 100' });
    else filtros.limit = l;
  }

  if (errores.length) return next(validationError(errores));
  req.filtros = filtros;
  next();
}
