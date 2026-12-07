import { asyncHandler } from '../utils/asyncHandler.js';
import * as service from '../services/incidencias.service.js';

export const crear = asyncHandler(async (req, res) => {
  const data = await service.crearIncidencia(req.body, req.user);
  res.status(201).json({ ok: true, data });
});

export const listar = asyncHandler(async (req, res) => {
  const { data, paginacion } = await service.listarIncidencias({ filtros: req.filtros });
  res.json({ ok: true, data, paginacion });
});

export const listarMias = asyncHandler(async (req, res) => {
  const { data, paginacion } = await service.listarIncidencias({
    filtros: req.filtros,
    reportanteId: req.user.id,
  });
  res.json({ ok: true, data, paginacion });
});

export const obtener = asyncHandler(async (req, res) => {
  const data = await service.obtenerIncidencia(req.params.id, req.user);
  res.json({ ok: true, data });
});

export const asignar = asyncHandler(async (req, res) => {
  const data = await service.asignarTecnico(req.params.id, req.body.tecnico_id);
  res.json({ ok: true, data });
});

export const cambiarEstado = asyncHandler(async (req, res) => {
  const data = await service.cambiarEstado(req.params.id, req.body.estado, req.user);
  res.json({ ok: true, data });
});

export const estadisticas = asyncHandler(async (req, res) => {
  const data = await service.obtenerEstadisticas();
  res.json({ ok: true, data });
});
