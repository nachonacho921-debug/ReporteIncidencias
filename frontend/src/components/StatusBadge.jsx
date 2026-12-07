
import { ESTADO_LABEL, cap } from '../constants.js';

const normalizarClase = (valor = '') =>
  valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, '_');

export const StatusBadge = ({ estado }) => (
  <span className={`badge estado-${normalizarClase(estado)}`}>
    {ESTADO_LABEL[estado] || cap(estado)}
  </span>
);

export const PriorityBadge = ({ prioridad }) => (
  <span className={`badge prio-${normalizarClase(prioridad)}`}>
    {cap(prioridad)}
  </span>
);
