
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { query } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

const DUMMY_HASH = bcrypt.hashSync(
  'relleno-anti-timing',
  env.bcryptRounds,
);

function generarToken(user) {
  return jwt.sign(
    { rol: user.rol },
    env.jwtSecret,
    {
      algorithm: 'HS256',
      subject: String(user.id),
      expiresIn: env.jwtExpiresIn,
    },
  );
}

function respuestaUsuario(user) {
  return {
    token: generarToken(user),
    tipo: 'Bearer',
    expira_en: env.jwtExpiresIn,
    usuario: {
      id: user.id,
      nombre: user.nombre,
      email: user.email,
      rol: user.rol,
    },
  };
}

export async function login({ email, password }) {
  const { rows } = await query(
    `SELECT id, nombre, email, password_hash, rol
     FROM usuarios
     WHERE email = $1`,
    [email],
  );

  const user = rows[0];

  const coincide = await bcrypt.compare(
    password,
    user?.password_hash ?? DUMMY_HASH,
  );

  if (!user || !coincide) {
    throw new AppError(401, 'Credenciales inválidas', {
      code: 'CREDENCIALES_INVALIDAS',
    });
  }

  return respuestaUsuario(user);
}

export async function register({ nombre, email, password }) {
  const passwordHash = await bcrypt.hash(
    password,
    env.bcryptRounds,
  );

  const { rows } = await query(
    `INSERT INTO usuarios (nombre, email, password_hash, rol)
     VALUES ($1, $2, $3, 'reportante')
     ON CONFLICT (email) DO NOTHING
     RETURNING id, nombre, email, rol`,
    [nombre, email, passwordHash],
  );

  const user = rows[0];

  if (!user) {
    throw new AppError(409, 'Este correo electrónico ya está registrado', {
      code: 'EMAIL_DUPLICADO',
    });
  }

  return respuestaUsuario(user);
}

export async function findUserById(id) {
  if (!Number.isInteger(id)) return null;

  const { rows } = await query(
    'SELECT id, nombre, email, rol FROM usuarios WHERE id = $1',
    [id],
  );

  return rows[0] ?? null;
}
