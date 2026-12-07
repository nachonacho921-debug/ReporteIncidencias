
export const CATEGORIAS = [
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
];

export const PRIORIDADES = [
  'Baja',
  'Media',
  'Alta',
  'Crítica',
];

export const ESTADOS = [
  'Reportada',
  'Asignada',
  'En proceso',
  'Resuelta',
];

export const ESTADO_LABEL = {
  Reportada: 'Reportada',
  Asignada: 'Asignada',
  'En proceso': 'En proceso',
  Resuelta: 'Resuelta',
};

export const SIGUIENTE_ESTADO = {
  Reportada: 'Asignada',
  Asignada: 'En proceso',
  'En proceso': 'Resuelta',
};

export const ACCION_LABEL = {
  Asignada: 'Marcar como asignada',
  'En proceso': 'Iniciar trabajo',
  Resuelta: 'Marcar como resuelta',
};

export const ROLES = {
  REPORTANTE: 'reportante',
  ADMIN: 'admin',
};

export const HOME_POR_ROL = {
  reportante: '/panel',
  admin: '/admin',
};

export const cap = (s = '') =>
  String(s)
    .charAt(0)
    .toUpperCase() +
  String(s)
    .slice(1)
    .replace(/_/g, ' ');
