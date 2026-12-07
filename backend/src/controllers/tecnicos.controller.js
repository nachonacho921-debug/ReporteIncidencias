import { asyncHandler } from '../utils/asyncHandler.js';
import * as tecnicosService from '../services/tecnicos.service.js';

export const listar = asyncHandler(async (req, res) => {
  const data = await tecnicosService.listarTecnicos();
  res.json({ ok: true, data });
});
