import { useState } from 'react';
import { useFetch } from '../hooks/useFetch.js';
import { getTecnicos, asignarTecnico, cambiarEstado } from '../api/services.js';
import { SIGUIENTE_ESTADO, ACCION_LABEL } from '../constants.js';
import { Loading, ErrorBox } from './Feedback.jsx';

// Cada acción espera la confirmación del servidor y solo entonces llama a onChanged() (recarga).
export default function AdminActions({ incidencia, onChanged }) {
  const tecnicos = useFetch(getTecnicos, []);
  const [tecnicoId, setTecnicoId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async (fn) => {
    if (busy) return;
    setBusy(true); setError('');
    try { await fn(); await onChanged(); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  const siguiente = SIGUIENTE_ESTADO[incidencia.estado];
  const sinTecnico = !incidencia.tecnico && siguiente === 'Asignada';

  return (
    <section className="card"><h2>Gestión</h2>
      <ErrorBox message={error} />
      {tecnicos.loading ? <Loading /> : (
        <div className="row">
          <label>Técnico
            <select value={tecnicoId} onChange={(e) => setTecnicoId(e.target.value)} disabled={busy}>
              <option value="">Seleccionar…</option>
              {(tecnicos.data || []).map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
            </select>
          </label>
          <button className="btn" disabled={!tecnicoId || busy} onClick={() => run(() => asignarTecnico(incidencia.id, tecnicoId))}>Asignar técnico</button>
        </div>
      )}
      <ErrorBox message={tecnicos.error} onRetry={tecnicos.reload} />
      {siguiente ? (
        <button className="btn" disabled={busy || sinTecnico} onClick={() => run(() => cambiarEstado(incidencia.id, siguiente))}>
          {busy ? 'Procesando…' : ACCION_LABEL[siguiente]}
        </button>
      ) : <p className="muted">La incidencia está cerrada.</p>}
      {sinTecnico && <p className="muted">Asigna un técnico antes de avanzar el estado.</p>}
    </section>
  );
}
