import { useState } from 'react';
import { CATEGORIAS, PRIORIDADES, cap } from '../constants.js';
import { ErrorBox } from './Feedback.jsx';

const INICIAL = { titulo: '', descripcion: '', ubicacion: '', categoria: CATEGORIAS[0], prioridad: PRIORIDADES[1] };

// No incluye `estado`: lo asigna el backend.
export default function IncidentForm({ onSubmit }) {
  const [form, setForm] = useState(INICIAL);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setError('');
    try { await onSubmit(form); setForm(INICIAL); } // se limpia solo si el servidor confirmó
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="form">
      <label>Título<input required value={form.titulo} onChange={set('titulo')} /></label>
      <label>Descripción<textarea required rows="4" value={form.descripcion} onChange={set('descripcion')} /></label>
      <label>Ubicación<input required value={form.ubicacion} onChange={set('ubicacion')} placeholder="Edificio, piso, aula" /></label>
      <div className="row">
        <label>Categoría<select value={form.categoria} onChange={set('categoria')}>{CATEGORIAS.map((c) => <option key={c} value={c}>{cap(c)}</option>)}</select></label>
        <label>Prioridad<select value={form.prioridad} onChange={set('prioridad')}>{PRIORIDADES.map((p) => <option key={p} value={p}>{cap(p)}</option>)}</select></label>
      </div>
      <ErrorBox message={error} />
      <button className="btn" disabled={busy}>{busy ? 'Enviando…' : 'Crear incidencia'}</button>
    </form>
  );
}
