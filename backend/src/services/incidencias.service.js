import { query, withTransaction } from '../config/db.js';
import { env } from '../config/env.js';
import {
  CATEGORIAS,
  ESTADOS,
  FLUJO_ESTADOS,
  PRIORIDADES,
  ROLES,
} from '../config/constants.js';
import { AppError } from '../utils/AppError.js';
import { validarTransicion } from './estados.js';

const SELECT_INCIDENCIA = `
  SELECT i.id, i.titulo, i.descripcion, i.ubicacion, i.categoria, i.prioridad, i.estado,
         i.reportante_id, i.tecnico_id,
         i.fecha_creacion, i.fecha_actualizacion, i.fecha_resolucion,
         u.nombre AS reportante_nombre,
         t.nombre AS tecnico_nombre, t.especialidad AS tecnico_especialidad
    FROM incidencias i
    JOIN usuarios u ON u.id = i.reportante_id
    LEFT JOIN tecnicos t ON t.id = i.tecnico_id`;

const mapIncidencia = (r) => ({
  id: r.id,
  titulo: r.titulo,
  descripcion: r.descripcion,
  ubicacion: r.ubicacion,
  categoria: r.categoria,
  prioridad: r.prioridad,
  estado: r.estado,
  reportante_id: r.reportante_id,
  tecnico_id: r.tecnico_id,
  fecha_creacion: r.fecha_creacion,
  fecha_actualizacion: r.fecha_actualizacion,
  fecha_resolucion: r.fecha_resolucion,
  reportante: { id: r.reportante_id, nombre: r.reportante_nombre },
  tecnico: r.tecnico_id
    ? { id: r.tecnico_id, nombre: r.tecnico_nombre, especialidad: r.tecnico_especialidad }
    : null,
});

async function obtenerPorId(id, db = { query }) {
  const { rows } = await db.query(`${SELECT_INCIDENCIA} WHERE i.id = $1`, [id]);
  if (!rows[0]) {
    throw new AppError(404, 'Incidencia no encontrada', { code: 'INCIDENCIA_NO_ENCONTRADA' });
  }
  return mapIncidencia(rows[0]);
}

export async function crearIncidencia(datos, usuario) {
  const { rows } = await query(
    `INSERT INTO incidencias (titulo, descripcion, ubicacion, categoria, prioridad, estado, reportante_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
    [
      datos.titulo,
      datos.descripcion,
      datos.ubicacion,
      datos.categoria,
      datos.prioridad,
      ESTADOS.REPORTADA, // siempre inicia como Reportada, sin importar lo que envíe el cliente
      usuario.id,
    ],
  );
  return obtenerPorId(rows[0].id);
}

export async function listarIncidencias({ filtros, reportanteId }) {
  const cond = [];
  const params = [];
  const agregar = (columna, valor) => {
    params.push(valor);
    cond.push(`${columna} = $${params.length}`);
  };

  if (reportanteId !== undefined) agregar('i.reportante_id', reportanteId);
  if (filtros.estado) agregar('i.estado', filtros.estado);
  if (filtros.prioridad) agregar('i.prioridad', filtros.prioridad);
  if (filtros.categoria) agregar('i.categoria', filtros.categoria);
  if (filtros.tecnico_id) agregar('i.tecnico_id', filtros.tecnico_id);

  const where = cond.length ? `WHERE ${cond.join(' AND ')}` : '';
  const { page, limit } = filtros;

  const { rows: conteo } = await query(
    `SELECT COUNT(*)::int AS total FROM incidencias i ${where}`,
    params,
  );
  const { rows } = await query(
    `${SELECT_INCIDENCIA} ${where}
     ORDER BY i.fecha_creacion DESC, i.id DESC
     LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, limit, (page - 1) * limit],
  );

  const total = conteo[0].total;
  return {
    data: rows.map(mapIncidencia),
    paginacion: { page, limit, total, total_paginas: Math.ceil(total / limit) },
  };
}

export async function obtenerIncidencia(id, usuario) {
  const incidencia = await obtenerPorId(id);

  if (usuario.rol !== ROLES.ADMIN && incidencia.reportante_id !== usuario.id) {
    throw new AppError(403, 'No tienes permiso para ver esta incidencia', {
      code: 'PERMISO_DENEGADO',
    });
  }

  const { rows } = await query(
    `SELECT h.id, h.estado_anterior, h.estado_nuevo, h.usuario_id,
            u.nombre AS usuario_nombre, h.fecha_cambio
       FROM historial_estados h
       JOIN usuarios u ON u.id = h.usuario_id
      WHERE h.incidencia_id = $1
      ORDER BY h.fecha_cambio ASC, h.id ASC`,
    [id],
  );
  return { ...incidencia, historial: rows };
}

export async function asignarTecnico(id, tecnicoId) {
  return withTransaction(async (client) => {
    // FOR UPDATE: bloquea la fila para evitar condiciones de carrera con cambios de estado
    const { rows } = await client.query(
      'SELECT id, estado FROM incidencias WHERE id = $1 FOR UPDATE',
      [id],
    );
    if (!rows[0]) {
      throw new AppError(404, 'Incidencia no encontrada', { code: 'INCIDENCIA_NO_ENCONTRADA' });
    }

    const { estado } = rows[0];
    if (estado !== ESTADOS.REPORTADA && estado !== ESTADOS.ASIGNADA) {
      throw new AppError(
        409,
        `No se puede asignar un técnico a una incidencia en estado "${estado}"`,
        { code: 'ASIGNACION_NO_PERMITIDA' },
      );
    }

    const tecnico = await client.query('SELECT id FROM tecnicos WHERE id = $1', [tecnicoId]);
    if (!tecnico.rows[0]) {
      throw new AppError(404, 'Técnico no encontrado', { code: 'TECNICO_NO_ENCONTRADO' });
    }

    await client.query(
      'UPDATE incidencias SET tecnico_id = $1, fecha_actualizacion = now() WHERE id = $2',
      [tecnicoId, id],
    );
    return obtenerPorId(id, client);
  });
}

export async function cambiarEstado(id, nuevoEstado, usuario) {
  return withTransaction(async (client) => {
    const { rows } = await client.query(
      'SELECT id, estado, tecnico_id FROM incidencias WHERE id = $1 FOR UPDATE',
      [id],
    );
    if (!rows[0]) {
      throw new AppError(404, 'Incidencia no encontrada', { code: 'INCIDENCIA_NO_ENCONTRADA' });
    }
    const actual = rows[0];

    validarTransicion(actual, nuevoEstado);

    const esResuelta = nuevoEstado === ESTADOS.RESUELTA;
    await client.query(
      `UPDATE incidencias
          SET estado = $1,
              fecha_actualizacion = now(),
              fecha_resolucion = CASE WHEN $2::boolean THEN now() ELSE fecha_resolucion END
        WHERE id = $3`,
      [nuevoEstado, esResuelta, id],
    );
    await client.query(
      `INSERT INTO historial_estados (incidencia_id, estado_anterior, estado_nuevo, usuario_id)
       VALUES ($1, $2, $3, $4)`,
      [id, actual.estado, nuevoEstado, usuario.id],
    );
    return obtenerPorId(id, client);
  });
}

/** Rellena con 0 las claves que no aparecen en el GROUP BY. */
const completar = (claves, filas, campo) => {
  const mapa = Object.fromEntries(claves.map((c) => [c, 0]));
  for (const f of filas) mapa[f[campo]] = f.total;
  return mapa;
};

export async function obtenerEstadisticas() {
  const tz = env.timezone;
  const HOY = '(now() AT TIME ZONE $1)::date';

  const [resumen, porEstado, porPrioridad, porCategoria, porTecnico, ultimosDias] =
    await Promise.all([
      query(
        `SELECT COUNT(*)::int AS total,
                COUNT(*) FILTER (WHERE estado <> 'Resuelta')::int AS abiertas,
                COUNT(*) FILTER (WHERE estado = 'Reportada' AND tecnico_id IS NULL)::int AS sin_tecnico,
                COUNT(*) FILTER (WHERE prioridad IN ('Alta','Crítica') AND estado <> 'Resuelta')::int AS urgentes_abiertas,
                COUNT(*) FILTER (WHERE (fecha_creacion AT TIME ZONE $1)::date = ${HOY})::int AS reportadas_hoy,
                COUNT(*) FILTER (WHERE fecha_resolucion IS NOT NULL
                                   AND (fecha_resolucion AT TIME ZONE $1)::date = ${HOY})::int AS resueltas_hoy,
                ROUND((AVG(EXTRACT(EPOCH FROM (fecha_resolucion - fecha_creacion)) / 3600)
                       FILTER (WHERE fecha_resolucion IS NOT NULL))::numeric, 2) AS tiempo_promedio_resolucion_horas,
                (now() AT TIME ZONE $1)::date::text AS fecha_hoy
           FROM incidencias`,
        [tz],
      ),
      query('SELECT estado, COUNT(*)::int AS total FROM incidencias GROUP BY estado'),
      query('SELECT prioridad, COUNT(*)::int AS total FROM incidencias GROUP BY prioridad'),
      query('SELECT categoria, COUNT(*)::int AS total FROM incidencias GROUP BY categoria'),
      query(
        `SELECT t.id, t.nombre, t.especialidad,
                COUNT(i.id) FILTER (WHERE i.estado IN ('Asignada','En proceso'))::int AS activas,
                COUNT(i.id) FILTER (WHERE i.estado = 'Resuelta')::int AS resueltas
           FROM tecnicos t
           LEFT JOIN incidencias i ON i.tecnico_id = t.id
          GROUP BY t.id
          ORDER BY t.id`,
      ),
      query(
        `SELECT to_char(d, 'YYYY-MM-DD') AS fecha,
                (SELECT COUNT(*)::int FROM incidencias
                  WHERE (fecha_creacion AT TIME ZONE $1)::date = d::date) AS reportadas,
                (SELECT COUNT(*)::int FROM incidencias
                  WHERE fecha_resolucion IS NOT NULL
                    AND (fecha_resolucion AT TIME ZONE $1)::date = d::date) AS resueltas
           FROM generate_series(${HOY} - 6, ${HOY}, interval '1 day') AS d
          ORDER BY d`,
        [tz],
      ),
    ]);

  const r = resumen.rows[0];
  return {
    generado_en: new Date().toISOString(),
    zona_horaria: tz,
    hoy: {
      fecha: r.fecha_hoy,
      reportadas: r.reportadas_hoy,
      resueltas: r.resueltas_hoy,
    },
    totales: {
      total: r.total,
      abiertas: r.abiertas,
      sin_tecnico: r.sin_tecnico,
      urgentes_abiertas: r.urgentes_abiertas,
      tiempo_promedio_resolucion_horas:
        r.tiempo_promedio_resolucion_horas === null
          ? null
          : Number(r.tiempo_promedio_resolucion_horas),
    },
    por_estado: completar(FLUJO_ESTADOS, porEstado.rows, 'estado'),
    por_prioridad: completar(PRIORIDADES, porPrioridad.rows, 'prioridad'),
    por_categoria: completar(CATEGORIAS, porCategoria.rows, 'categoria'),
    por_tecnico: porTecnico.rows,
    ultimos_7_dias: ultimosDias.rows,
  };
}
