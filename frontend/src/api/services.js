
import { api } from './client.js';

// Extrae los datos de las respuestas del backend.
const extraerDatos = async (solicitud) => {
  const respuesta = await solicitud;

  if (!respuesta?.ok) {
    throw new Error(
      respuesta?.error?.message ||
      'El servidor devolvió una respuesta inesperada.'
    );
  }

  return respuesta.data;
};

// Autenticación
export const login = (email, password) =>
  extraerDatos(
    api('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    })
  );

// Incidencias
export const getMisIncidencias = async () => {
  const respuesta = await api('/api/incidencias/mias?limit=100');

  if (!respuesta?.ok) {
    throw new Error('Error al obtener tus incidencias.');
  }

  return respuesta.data;
};

export const getIncidencias = async () => {
  const respuesta = await api('/api/incidencias?limit=100');

  if (!respuesta?.ok) {
    throw new Error('Error al obtener las incidencias.');
  }

  return respuesta.data;
};

export const crearIncidencia = (datos) =>
  extraerDatos(
    api('/api/incidencias', {
      method: 'POST',
      body: datos,
    })
  );

export const getIncidencia = (id) =>
  extraerDatos(api(`/api/incidencias/${id}`));

// Administración de incidencias
export const asignarTecnico = (id, tecnicoId) =>
  extraerDatos(
    api(`/api/incidencias/${id}/asignar`, {
      method: 'PATCH',
      body: { tecnico_id: Number(tecnicoId) },
    })
  );

export const cambiarEstado = (id, estado) =>
  extraerDatos(
    api(`/api/incidencias/${id}/estado`, {
      method: 'PATCH',
      body: { estado },
    })
  );

// Técnicos
export const getTecnicos = () =>
  extraerDatos(api('/api/tecnicos'));

// Estadísticas
export const getEstadisticas = () =>
  extraerDatos(api('/api/incidencias/estadisticas'));


export const registrarUsuario = (datos) =>
  extraerDatos(
    api('/api/auth/registro', {
      method: 'POST',
      body: datos,
    })
  );
