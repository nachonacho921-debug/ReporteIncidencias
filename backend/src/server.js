import app from './app.js';
import { env } from './config/env.js';
import { pool } from './config/db.js';

try {
  await pool.query('SELECT 1');
  console.log('Conexión a PostgreSQL establecida');
} catch (err) {
  console.error('No se pudo conectar a la base de datos:', err.message);
  process.exit(1);
}

const server = app.listen(env.port, () => {
  console.log(`Ziven Incident API escuchando en el puerto ${env.port} (${env.nodeEnv})`);
});

const apagar = (senal) => {
  console.log(`${senal} recibido, cerrando...`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
};
process.on('SIGINT', () => apagar('SIGINT'));
process.on('SIGTERM', () => apagar('SIGTERM'));
