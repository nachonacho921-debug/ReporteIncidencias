
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as ctrl from '../controllers/auth.controller.js';
import {
  validarLogin,
  validarRegistro,
} from '../validators/auth.validator.js';

const router = Router();

const limitarLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    error: {
      code: 'DEMASIADOS_INTENTOS',
      message: 'Demasiados intentos de inicio de sesión. Intenta de nuevo en 15 minutos',
    },
  },
});

const limitarRegistro = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    error: {
      code: 'DEMASIADOS_REGISTROS',
      message: 'Demasiados registros. Intenta de nuevo más tarde',
    },
  },
});

router.post('/login', limitarLogin, validarLogin, ctrl.login);

router.post('/registro', limitarRegistro, validarRegistro, ctrl.register);

export default router;
