import express from 'express';
import mongoose from 'mongoose';
import Incident, { NEXT } from './Incident.js';

const app = express();
app.use(express.json());

// Small helper: stop the request with a status code and message
const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };

async function findIncident(id) {
  if (!mongoose.isValidObjectId(id)) fail(400, 'Invalid id');
  return (await Incident.findById(id)) ?? fail(404, 'Incident not found');
}

app.get('/api/incidents', async (req, res) => {
  const filter = {};
  // Accept only plain strings, so nobody can inject a query object
  for (const key of ['status', 'severity']) {
    if (typeof req.query[key] === 'string' && req.query[key]) filter[key] = req.query[key];
  }
  res.json(await Incident.find(filter).sort({ createdAt: -1 }));
});

app.post('/api/incidents', async (req, res) => {
  const { title, description, severity } = req.body ?? {};
  const incident = await Incident.create({
    title, description, severity, timeline: [{ text: 'Incident created' }],
  });
  res.status(201).json(incident);
});

app.patch('/api/incidents/:id/advance', async (req, res) => {
  const incident = await findIncident(req.params.id);
  const next = NEXT[incident.status] ?? fail(409, 'Incident is already resolved');
  incident.status = next;
  incident.timeline.push({ text: `Marked ${next}` });
  res.json(await incident.save());
});

app.post('/api/incidents/:id/notes', async (req, res) => {
  const text = String(req.body?.text ?? '').trim();
  if (!text || text.length > 500) fail(400, 'Note must be 1 to 500 characters');
  const incident = await findIncident(req.params.id);
  incident.timeline.push({ text });
  res.status(201).json(await incident.save());
});

app.delete('/api/incidents/:id', async (req, res) => {
  await (await findIncident(req.params.id)).deleteOne();
  res.status(204).end();
});

app.use('/api', (req, res) => res.status(404).json({ error: 'Route not found' }));

// Express 5 sends errors from async routes here automatically
app.use((err, req, res, next) => {
  const status = err.name === 'ValidationError' ? 400 : err.status ?? 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : err.message });
});

export default app;
