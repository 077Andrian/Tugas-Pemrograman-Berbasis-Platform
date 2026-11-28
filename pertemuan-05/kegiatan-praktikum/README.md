# Kegiatan Praktikum P5 — CRUD, Validasi & Error

Dokumen ini menjadi panduan menjalankan dan mencatat demonstrasi P5. Implementasi API berada pada `pertemuan-04/lampiran-kode-lengkap/backend/src/app.js`, `errors.js`, dan `jadwal-service.js`.

## Menjalankan demonstrasi

1. Pastikan Docker MySQL aktif.
2. Jalankan backend dari folder `pertemuan-04/lampiran-kode-lengkap/backend`:
   ```bash
   npm run dev
   ```
3. Dari root repository individu, jalankan:
   ```bash
   node pertemuan-04/lampiran-kode-lengkap/scripts/demo.mjs
   ```

Skrip demo dirancang memeriksa urutan login 200, create 201, read 200, update 200, delete 204, dan read setelah delete 404. Jika status berbeda, skrip keluar dengan kode bukan nol.

## Hal yang perlu diamati

- POST membuat jadwal dan menghasilkan 201.
- GET membaca data dan menghasilkan 200.
- PUT mengganti judul serta kapasitas dan menghasilkan 200.
- DELETE berhasil tanpa body dan menghasilkan 204.
- GET terhadap ID yang sudah dihapus menghasilkan 404.
- Input tidak valid ditolak oleh Zod dengan 400.
- Endpoint mutasi jadwal hanya dapat digunakan oleh ADMIN; pengguna MAHASISWA tidak memiliki hak tersebut.

## Catatan bukti

Simpan screenshot atau log terminal setelah demo benar-benar dijalankan. Jangan menulis hasil pengujian sebagai berhasil sebelum respons aktual terlihat. Hindari menyimpan token JWT atau file `.env` ke repository.
