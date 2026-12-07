export const ROLES = Object.freeze({
  REPORTANTE: 'reportante',
  ADMIN: 'admin',
});

export const ESTADOS = Object.freeze({
  REPORTADA: 'Reportada',
  ASIGNADA: 'Asignada',
  EN_PROCESO: 'En proceso',
  RESUELTA: 'Resuelta',
});

// El orden de este arreglo ES el flujo permitido
export const FLUJO_ESTADOS = Object.freeze([
  ESTADOS.REPORTADA,
  ESTADOS.ASIGNADA,
  ESTADOS.EN_PROCESO,
  ESTADOS.RESUELTA,
]);

export const PRIORIDADES = Object.freeze(['Baja', 'Media', 'Alta', 'Crítica']);

export const CATEGORIAS = Object.freeze([
  'Infraestructura',
  'Electricidad',
  'Redes e internet',
  'Equipos de cómputo',
  'Plomería',
  'Climatización',
  'Mobiliario',
  'Seguridad',
  'Limpieza',
  'Otro',
]);
