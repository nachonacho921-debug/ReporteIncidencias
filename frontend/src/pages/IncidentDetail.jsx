
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { getIncidencia } from '../api/services.js';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge.jsx';
import AdminActions from '../components/AdminActions.jsx';
import { Loading, ErrorBox } from '../components/Feedback.jsx';
import { HOME_POR_ROL, ROLES, cap } from '../constants.js';

export default function IncidentDetail() {
  const { id } = useParams();
  const { user } = useAuth();

  const {
    data: i,
    loading,
    error,
    reload,
  } = useFetch(() => getIncidencia(id), [id]);

  return (
    <div className="detail-page">
      <Link to={HOME_POR_ROL[user.rol] || '/login'}>
        ← Volver
      </Link>

      <ErrorBox message={error} onRetry={reload} />

      {loading && !i && <Loading />}

      {!loading && !error && !i && (
        <p className="empty">No se encontró la incidencia solicitada.</p>
      )}

      {i && (
        <>
          <p className="eyebrow">SEGUIMIENTO / INCIDENCIA #{i.id}</p>
          <h1>#{i.id} {i.titulo}</h1>

          <div className="card detail">
            <p>
              <StatusBadge estado={i.estado} />
              <PriorityBadge prioridad={i.prioridad} />
            </p>

            <p>{i.descripcion}</p>

            <dl>
              <dt>Ubicación</dt>
              <dd>{i.ubicacion}</dd>

              <dt>Categoría</dt>
              <dd>{cap(i.categoria)}</dd>

              <dt>Técnico asignado</dt>
              <dd>{i.tecnico?.nombre ?? 'Sin asignar'}</dd>

              {i.reportante && (
                <>
                  <dt>Reportante</dt>
                  <dd>{i.reportante.nombre}</dd>
                </>
              )}
            </dl>
          </div>

          {user.rol === ROLES.ADMIN && (
            <AdminActions
              incidencia={i}
              onChanged={reload}
            />
          )}
        </>
      )}
    </div>
  );
}
