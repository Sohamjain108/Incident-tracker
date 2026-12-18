import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import app from '../src/app.js';

let server, base;
before(async () => {
  // Separate test database, deleted after the run
  await mongoose.connect(process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/incidents_test');
  server = app.listen(0);
  base = `http://localhost:${server.address().port}/api/incidents`;
});
after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  server.close();
});

const call = (method, path = '', body) => fetch(base + path, {
  method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body),
});

test('rejects missing title and bad severity', async () => {
  assert.equal((await call('POST', '', {})).status, 400);
  assert.equal((await call('POST', '', { title: 'x', severity: 'huge' })).status, 400);
});

test('full workflow: create, filter, note, advance, delete', async () => {
  const { _id } = await (await call('POST', '', { title: 'API down', severity: 'high' })).json();
  assert.equal((await (await call('GET', '?severity=high')).json()).length, 1);
  assert.equal((await (await call('GET', '?status=resolved')).json()).length, 0);
  assert.equal((await call('POST', `/${_id}/notes`, { text: 'Restarted pod' })).status, 201);
  assert.equal((await call('POST', `/${_id}/notes`, { text: ' ' })).status, 400);
  assert.equal((await (await call('PATCH', `/${_id}/advance`)).json()).status, 'acknowledged');
  assert.equal((await (await call('PATCH', `/${_id}/advance`)).json()).status, 'resolved');
  assert.equal((await call('PATCH', `/${_id}/advance`)).status, 409);
  assert.equal((await call('DELETE', `/${_id}`)).status, 204);
  assert.equal((await call('DELETE', `/${_id}`)).status, 404);
});

test('rejects invalid id', async () => {
  assert.equal((await call('PATCH', '/abc/advance')).status, 400);
});
