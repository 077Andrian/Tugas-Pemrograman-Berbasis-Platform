# Tugas CRUD API — Manajemen Inventaris Barang

**Nama:** Moh Andrian Maulana  
**NIM:** 2024520077  
**Kelas:** A  
**Mata kuliah:** Pemrograman Berbasis Platform

## Deskripsi
Aplikasi CRUD sederhana untuk mengelola data inventaris barang. Frontend HTML, CSS, dan JavaScript berkomunikasi dengan REST API Express. Data disimpan sementara di memory backend agar proyek dapat langsung dijalankan tanpa konfigurasi database tambahan.

## Fitur
- **Create:** menambahkan barang.
- **Read:** menampilkan dan mencari barang.
- **Update:** mengubah nama, kategori, stok, dan harga.
- **Delete:** menghapus barang.
- Validasi input dan respons HTTP yang sesuai.
- Tampilan web responsif.

## Teknologi
Node.js, Express, REST API, HTML, CSS, dan JavaScript Fetch API.

## Menjalankan aplikasi
Pastikan Node.js sudah terpasang. Buka terminal pada folder ini, lalu jalankan:

```bash
npm install
npm run dev
```

Buka browser pada `http://localhost:3000`.

## Endpoint API
Base URL: `http://localhost:3000/api/barang`

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/barang` | Melihat semua barang |
| GET | `/api/barang/:id` | Melihat satu barang |
| POST | `/api/barang` | Menambahkan barang |
| PUT | `/api/barang/:id` | Memperbarui barang |
| DELETE | `/api/barang/:id` | Menghapus barang |

### Contoh body POST/PUT
```json
{
  "nama": "Arduino Uno",
  "kategori": "Elektronik",
  "stok": 10,
  "harga": 125000
}
```

## Pengujian
Jalankan `npm test` untuk pengujian endpoint API. Pengujian dilakukan terhadap operasi GET, POST, PUT, DELETE, validasi, dan data yang tidak ditemukan.

## Catatan
Data disimpan dalam memory proses. Data contoh akan kembali ke kondisi awal ketika server dimulai ulang. Untuk tugas CRUD dasar, API sudah dapat diuji melalui aplikasi web atau Postman.
