import { Link } from 'react-router-dom';
import { StatusBadge, PriorityBadge } from './StatusBadge.jsx';
import { Empty } from './Feedback.jsx';
import { cap } from '../constants.js';

export default function IncidentList({ incidencias, showReporter = false }) {
  if (!incidencias?.length) return <Empty>No hay incidencias para mostrar.</Empty>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>
          <th>#</th><th>Título</th><th>Categoría</th><th>Prioridad</th><th>Estado</th>
          {showReporter && <th>Reportante</th>}<th>Técnico</th><th></th>
        </tr></thead>
        <tbody>
          {incidencias.map((i) => (
            <tr key={i.id}>
              <td>{i.id}</td><td>{i.titulo}</td><td>{cap(i.categoria)}</td>
              <td><PriorityBadge prioridad={i.prioridad} /></td>
              <td><StatusBadge estado={i.estado} /></td>
              {showReporter && <td>{i.reportante?.nombre ?? '—'}</td>}
              <td>{i.tecnico?.nombre ?? 'Sin asignar'}</td>
              <td><Link to={`/incidencias/${i.id}`}>Ver detalle</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
