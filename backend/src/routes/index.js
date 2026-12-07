import { Router } from 'express';
import authRoutes from './auth.routes.js';
import incidenciasRoutes from './incidencias.routes.js';
import tecnicosRoutes from './tecnicos.routes.js';

const router = Router();

router.get('/health', (req, res) => res.json({ ok: true, servicio: 'ziven-incident', fecha: new Date().toISOString() }));
router.use('/auth', authRoutes);
router.use('/incidencias', incidenciasRoutes);
router.use('/tecnicos', tecnicosRoutes);

export default router;
