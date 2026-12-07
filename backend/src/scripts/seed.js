import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';

const TECNICOS = [
  ['Carlos Mendoza', 'Electricidad'],
  ['Lucía Fernández', 'Redes e internet'],
  ['Marco Quispe', 'Equipos de cómputo'],
  ['Andrea Rojas', 'Infraestructura y pintura'],
  ['Javier Choque', 'Plomería'],
  ['Valeria Suárez', 'Climatización'],
  ['Diego Mamani', 'Mobiliario y carpintería'],
  ['Patricia Limachi', 'Seguridad y CCTV'],
];

const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD || '';
const adminNombre = process.env.ADMIN_NOMBRE || 'Administrador';

if (!adminEmail || adminPassword.length < 10) {
  console.error('Define ADMIN_EMAIL y ADMIN_PASSWORD (mínimo 10 caracteres) en el .env');
  process.exit(1);
}

try {
  // Administrador único (el índice parcial de la BD impide un segundo admin)
  const hash = await bcrypt.hash(adminPassword, env.bcryptRounds);
  const existente = await pool.query("SELECT id FROM usuarios WHERE rol = 'admin'");
  if (existente.rows[0]) {
    await pool.query(
      'UPDATE usuarios SET nombre = $1, email = $2, password_hash = $3 WHERE id = $4',
      [adminNombre, adminEmail, hash, existente.rows[0].id],
    );
    console.log(`Administrador actualizado: ${adminEmail}`);
  } else {
    await pool.query(
      "INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES ($1, $2, $3, 'admin')",
      [adminNombre, adminEmail, hash],
    );
    console.log(`Administrador creado: ${adminEmail}`);
  }

  // Ocho técnicos ficticios (solo si la tabla está vacía)
  const { rows } = await pool.query('SELECT COUNT(*)::int AS n FROM tecnicos');
  if (rows[0].n === 0) {
    for (const [nombre, especialidad] of TECNICOS) {
      await pool.query('INSERT INTO tecnicos (nombre, especialidad) VALUES ($1, $2)', [nombre, especialidad]);
    }
    console.log('Técnicos creados: 8');
  } else {
    console.log(`Técnicos existentes: ${rows[0].n} (no se modifican)`);
  }

  // Reportantes de demostración (opcional)
  const demoPass = process.env.DEMO_REPORTANTE_PASSWORD;
  if (demoPass) {
    const demoHash = await bcrypt.hash(demoPass, env.bcryptRounds);
    for (const [nombre, email] of [
      ['Estudiante Demo', 'estudiante@ziven.edu'],
      ['Docente Demo', 'docente@ziven.edu'],
    ]) {
      await pool.query(
        `INSERT INTO usuarios (nombre, email, password_hash, rol)
         VALUES ($1, $2, $3, 'reportante') ON CONFLICT (email) DO NOTHING`,
        [nombre, email, demoHash],
      );
    }
    console.log('Reportantes de demostración listos: estudiante@ziven.edu, docente@ziven.edu');
  }
} catch (err) {
  console.error('Error en el seed:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
