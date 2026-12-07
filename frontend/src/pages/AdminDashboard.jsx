import { useState, useMemo } from 'react';
import { useFetch } from '../hooks/useFetch.js';
import { getIncidencias, getEstadisticas } from '../api/services.js';
import IncidentList from '../components/IncidentList.jsx';
import { Loading, ErrorBox } from '../components/Feedback.jsx';
import { ESTADOS, ESTADO_LABEL, PRIORIDADES, CATEGORIAS, cap } from '../constants.js';

const Select = ({ label, value, onChange, options, fmt = cap }) => (
  <label>{label}
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Todos</option>
      {options.map((o) => <option key={o} value={o}>{fmt(o)}</option>)}
    </select>
  </label>
);

export default function AdminDashboard() {
  const lista = useFetch(getIncidencias, []);
  const stats = useFetch(getEstadisticas, []);
  const [f, setF] = useState({ estado: '', prioridad: '', categoria: '' });

  const filtradas = useMemo(
    () => (lista.data || []).filter((i) => Object.entries(f).every(([k, v]) => !v || i[k] === v)),
    [lista.data, f]
  );

  return (
    <div className="admin-dashboard">
      <header className="page-heading">
        <p className="eyebrow">CENTRO DE ATENCIÓN / ADMINISTRACIÓN</p>
        <h1>Vista general.</h1>
        <p className="page-heading__description">
          Revisa la actividad, prioriza solicitudes y acompaña cada resolución.
        </p>
      </header>
      <section className="admin-section">
        <header className="dashboard-panel__heading">
          <span className="section-index">01</span>
          <div>
            <p className="eyebrow">RESUMEN</p>
            <h2>Estadísticas</h2>
          </div>
        </header>
        <ErrorBox message={stats.error} onRetry={stats.reload} />
        
{stats.loading ? (
  <Loading />
) : stats.data?.totales ? (
  <div className="stats">
    <div className="card stat">
      <strong>{stats.data.totales.total ?? 0}</strong>
      <span>Total de incidencias</span>
    </div>

    <div className="card stat">
      <strong>{stats.data.totales.abiertas ?? 0}</strong>
      <span>Incidencias abiertas</span>
    </div>

    <div className="card stat">
      <strong>{stats.data.totales.sin_tecnico ?? 0}</strong>
      <span>Sin técnico</span>
    </div>

    <div className="card stat">
      <strong>{stats.data.totales.urgentes_abiertas ?? 0}</strong>
      <span>Urgentes</span>
    </div>

    <div className="card stat">
      <strong>
        {stats.data.totales.tiempo_promedio_resolucion_horas ?? '—'}
      </strong>
      <span>Horas promedio de resolución</span>
    </div>
  </div>
) : null}

      </section>
      <section className="admin-section" id="incidencias">
        <header className="dashboard-panel__heading">
          <span className="section-index">02</span>
          <div>
            <p className="eyebrow">BANDEJA DE ENTRADA</p>
            <h2>Incidencias</h2>
            <p>Filtra y abre un reporte para consultar su seguimiento.</p>
          </div>
        </header>
        <div className="row filters">
          <Select label="Estado" value={f.estado} onChange={(v) => setF({ ...f, estado: v })} options={ESTADOS} fmt={(e) => ESTADO_LABEL[e]} />
          <Select label="Prioridad" value={f.prioridad} onChange={(v) => setF({ ...f, prioridad: v })} options={PRIORIDADES} />
          <Select label="Categoría" value={f.categoria} onChange={(v) => setF({ ...f, categoria: v })} options={CATEGORIAS} />
        </div>
        <ErrorBox message={lista.error} onRetry={lista.reload} />
        {lista.loading ? <Loading /> : !lista.error && <IncidentList incidencias={filtradas} showReporter />}
      </section>
    </div>
  );
}
