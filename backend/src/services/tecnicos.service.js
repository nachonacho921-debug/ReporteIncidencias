import { query } from '../config/db.js';

export async function listarTecnicos() {
  const { rows } = await query('SELECT id, nombre, especialidad FROM tecnicos ORDER BY id');
  return rows;
}
