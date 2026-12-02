import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBarangRouter } from './src/routes/barang.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/barang', createBarangRouter());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API inventaris berjalan' });
});

app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint tidak ditemukan' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Terjadi kesalahan pada server' });
});

app.listen(PORT, () => {
  console.log(`Server inventaris berjalan di http://localhost:${PORT}`);
});

export default app;
