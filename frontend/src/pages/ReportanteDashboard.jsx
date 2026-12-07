import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { getMisIncidencias, crearIncidencia } from '../api/services.js';
import IncidentForm from '../components/IncidentForm.jsx';
import IncidentList from '../components/IncidentList.jsx';
import { Loading, ErrorBox } from '../components/Feedback.jsx';

const esHoy = (f) => f && new Date(f).toDateString() === new Date().toDateString();

export default function ReportanteDashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(getMisIncidencias, []);
  // El contador diario se calcula con los datos recibidos (campo `createdAt` o `fecha_creacion`).
  const hoy = (data || []).filter((i) => esHoy(i.createdAt || i.fecha_creacion)).length;

  return (
    <div className="reporter-dashboard">
      <header className="page-heading">
        <p className="eyebrow">TU ESPACIO / REPORTANTE</p>
        <h1>Hola, <em>{user.nombre}</em>.</h1>
        <p className="page-heading__description">
          Reporta algo que necesita atención o revisa cómo avanzan tus solicitudes.
        </p>
        <div className="reporter-counter">
          <span className="eyebrow">REPORTES DE HOY</span>
          <strong>{loading ? '…' : hoy}</strong>
        </div>
      </header>

      <div className="reporter-grid">
        <section className="dashboard-panel reporter-form-panel" id="reportar">
          <header className="dashboard-panel__heading">
            <span className="section-index">01</span>
            <div>
              <p className="eyebrow">NUEVO REPORTE</p>
              <h2>¿Qué necesita atención?</h2>
              <p>Cuéntanos los detalles para que podamos ayudarte.</p>
            </div>
          </header>
          <IncidentForm onSubmit={async (d) => { await crearIncidencia(d); await reload(); }} />
        </section>

        <section className="dashboard-panel reporter-list-panel" id="seguimiento">
          <header className="dashboard-panel__heading">
            <span className="section-index">02</span>
            <div>
              <p className="eyebrow">SEGUIMIENTO</p>
              <h2>Mis incidencias</h2>
              <p>Consulta el estado y los detalles de tus reportes.</p>
            </div>
          </header>
          <ErrorBox message={error} onRetry={reload} />
          {loading ? <Loading /> : !error && <IncidentList incidencias={data} />}
        </section>
      </div>
    </div>
  );
}
