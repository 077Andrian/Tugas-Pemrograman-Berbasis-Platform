import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../server.js';

const server = app.listen(0);
const base = `http://127.0.0.1:${server.address().port}`;

async function api(path, options) {
  return fetch(`${base}${path}`, options);
}

test('API inventaris menyediakan CRUD lengkap dan validasi', async (t) => {
  t.after(() => server.close());

  const health = await api('/api/health');
  assert.equal(health.status, 200);
  assert.equal((await health.json()).status, 'ok');

  const list = await api('/api/barang');
  assert.equal(list.status, 200);
  assert.ok((await list.json()).total >= 1);

  const createdResponse = await api('/api/barang', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nama: 'Barang Test', kategori: 'Pengujian', stok: 5, harga: 10000 })
  });
  assert.equal(createdResponse.status, 201);
  const created = (await createdResponse.json()).data;
  assert.ok(created.id);

  const detail = await api(`/api/barang/${created.id}`);
  assert.equal(detail.status, 200);
  assert.equal((await detail.json()).data.nama, 'Barang Test');

  const invalid = await api('/api/barang', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nama: '', kategori: 'X', stok: -1, harga: -10 })
  });
  assert.equal(invalid.status, 400);

  const updatedResponse = await api(`/api/barang/${created.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nama: 'Barang Diperbarui', kategori: 'Pengujian', stok: 8, harga: 12000 })
  });
  assert.equal(updatedResponse.status, 200);
  assert.equal((await updatedResponse.json()).data.stok, 8);

  const deleted = await api(`/api/barang/${created.id}`, { method: 'DELETE' });
  assert.equal(deleted.status, 204);

  const missing = await api(`/api/barang/${created.id}`);
  assert.equal(missing.status, 404);
});
