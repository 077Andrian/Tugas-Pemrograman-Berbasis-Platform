import { Router } from 'express';
import { barangAwal } from '../data/barang.js';

const barang = barangAwal.map((item) => ({ ...item }));
let nextId = Math.max(...barang.map((item) => item.id), 0) + 1;

const validasi = (body) => {
  const nama = typeof body.nama === 'string' ? body.nama.trim() : '';
  const kategori = typeof body.kategori === 'string' ? body.kategori.trim() : '';
  const stok = Number(body.stok);
  const harga = Number(body.harga);
  const errors = [];

  if (nama.length < 2 || nama.length > 100) errors.push('Nama barang harus 2–100 karakter.');
  if (kategori.length < 2 || kategori.length > 60) errors.push('Kategori harus 2–60 karakter.');
  if (!Number.isInteger(stok) || stok < 0) errors.push('Stok harus bilangan bulat minimal 0.');
  if (!Number.isFinite(harga) || harga < 0) errors.push('Harga harus angka minimal 0.');

  return { errors, data: { nama, kategori, stok, harga } };
};

export function createBarangRouter() {
  const router = Router();

  router.get('/', (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const data = barang.filter((item) =>
      item.nama.toLowerCase().includes(q) || item.kategori.toLowerCase().includes(q)
    );
    res.json({ data, total: data.length });
  });

  router.get('/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: 'ID harus berupa bilangan bulat positif.' });
    }
    const item = barang.find((entry) => entry.id === id);
    if (!item) return res.status(404).json({ message: 'Barang tidak ditemukan.' });
    res.json({ data: item });
  });

  router.post('/', (req, res) => {
    const { errors, data } = validasi(req.body ?? {});
    if (errors.length) return res.status(400).json({ message: 'Validasi gagal.', errors });
    const item = { id: nextId++, ...data };
    barang.push(item);
    res.status(201).json({ message: 'Barang berhasil ditambahkan.', data: item });
  });

  router.put('/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: 'ID harus berupa bilangan bulat positif.' });
    }
    const index = barang.findIndex((entry) => entry.id === id);
    if (index === -1) return res.status(404).json({ message: 'Barang tidak ditemukan.' });
    const { errors, data } = validasi(req.body ?? {});
    if (errors.length) return res.status(400).json({ message: 'Validasi gagal.', errors });
    barang[index] = { id, ...data };
    res.json({ message: 'Barang berhasil diperbarui.', data: barang[index] });
  });

  router.delete('/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: 'ID harus berupa bilangan bulat positif.' });
    }
    const index = barang.findIndex((entry) => entry.id === id);
    if (index === -1) return res.status(404).json({ message: 'Barang tidak ditemukan.' });
    barang.splice(index, 1);
    res.status(204).end();
  });

  return router;
}
