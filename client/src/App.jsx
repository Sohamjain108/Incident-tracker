import { useEffect, useState } from 'react';
import { api } from './api.js';

const EMPTY = { title: '', description: '', severity: 'low' };
const ACTION = { open: 'Acknowledge', acknowledged: 'Resolve' };

export default function App() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState({ status: '', severity: '' });
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  const load = async () => setItems(await api('?' + new URLSearchParams(filter)));

  // Run an action, reload the list, and show any error
  async function run(action) {
    try {
      setError('');
      await action?.();
      await load();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  useEffect(() => { run(); }, [filter]);

  async function create(e) {
    e.preventDefault();
    if (await run(() => api('', 'POST', form))) setForm(EMPTY);
  }

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const pick = (e) => setFilter({ ...filter, [e.target.name]: e.target.value });
  const options = (list) => list.map((v) => <option key={v}>{v}</option>);

  return (
    <main>
      <h1>Incident Tracker</h1>
      {error && <p className="error" role="alert">{error}</p>}

      <form onSubmit={create}>
        <input name="title" placeholder="What is broken?" value={form.title} onChange={change} required maxLength="100" />
        <textarea name="description" placeholder="Details (optional)" value={form.description} onChange={change} maxLength="1000" />
        <select name="severity" aria-label="Severity" value={form.severity} onChange={change}>{options(['low', 'medium', 'high'])}</select>
        <button>Report incident</button>
      </form>

      <div className="row">
        <select name="status" aria-label="Filter by status" onChange={pick}>
          <option value="">All statuses</option>{options(['open', 'acknowledged', 'resolved'])}
        </select>
        <select name="severity" aria-label="Filter by severity" onChange={pick}>
          <option value="">All severities</option>{options(['low', 'medium', 'high'])}
        </select>
        <span>{items.length} shown</span>
      </div>

      {!items.length && <p>No incidents here. Report one above.</p>}
      {items.map((i) => (
        <article key={i._id} className={i.severity}>
          <h2>{i.title}</h2>
          <p><b>{i.severity}</b> severity, {i.status}</p>
          {i.description && <p>{i.description}</p>}
          <ul>
            {i.timeline.map((t) => <li key={t._id}>{new Date(t.at).toLocaleString()}: {t.text}</li>)}
          </ul>
          <form className="row" onSubmit={async (e) => {
            e.preventDefault();
            const el = e.target;
            if (await run(() => api(`/${i._id}/notes`, 'POST', { text: el.note.value }))) el.reset();
          }}>
            <input name="note" placeholder="Add a note" required maxLength="500" />
            <button>Add note</button>
          </form>
          <div className="row">
            {ACTION[i.status] && <button onClick={() => run(() => api(`/${i._id}/advance`, 'PATCH'))}>{ACTION[i.status]}</button>}
            <button className="plain" onClick={() => confirm('Delete this incident?') && run(() => api(`/${i._id}`, 'DELETE'))}>Delete</button>
          </div>
        </article>
      ))}
    </main>
  );
}
