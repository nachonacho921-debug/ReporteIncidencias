import { Router } from 'express';
import { ROLES } from '../config/constants.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/role.middleware.js';
import { validarIdParam } from '../validators/common.js';
import {
  validarAsignar,
  validarCrearIncidencia,
  validarEstado,
  validarListado,
} from '../validators/incidencias.validator.js';
import * as ctrl from '../controllers/incidencias.controller.js';

const router = Router();
router.use(authenticate);

router.post('/', authorize(ROLES.REPORTANTE), validarCrearIncidencia, ctrl.crear);

// Rutas estáticas ANTES de "/:id" para que "estadisticas" y "mias" no se interpreten como un ID
router.get('/estadisticas', authorize(ROLES.ADMIN), ctrl.estadisticas);
router.get('/mias', validarListado, ctrl.listarMias);

router.get('/', authorize(ROLES.ADMIN), validarListado, ctrl.listar);
router.get('/:id', validarIdParam, ctrl.obtener); // el servicio verifica propiedad si es reportante

router.patch('/:id/asignar', authorize(ROLES.ADMIN), validarIdParam, validarAsignar, ctrl.asignar);
router.patch('/:id/estado', authorize(ROLES.ADMIN), validarIdParam, validarEstado, ctrl.cambiarEstado);

export default router;
