# Kegiatan Praktikum P6 — Relasi & Transaksi Peserta

## Prasyarat
- Docker MySQL sudah aktif.
- Migrasi dan seed P4 sudah dijalankan.
- Backend berjalan pada port 3000.
- File implementasi tersedia di `pertemuan-04/lampiran-kode-lengkap`.

## 1. Demonstrasi API
Dari root repository individu jalankan:
```cmd
node pertemuan-04/lampiran-kode-lengkap/scripts/demo.mjs
```

Amati urutan yang diperiksa oleh skrip:
- Health 200 dan autentikasi tanpa token 401.
- Login salah 401 dan login akun seed berhasil.
- Mahasiswa tidak boleh membuat jadwal (403).
- Input kapasitas tidak valid ditolak (400).
- Admin membuat jadwal sementara (201).
- Mahasiswa mendaftar (201).
- Pendaftaran kedua untuk jadwal yang sama ditolak (409).
- Pengguna membaca pendaftarannya sendiri (200).
- Pengguna membatalkan pendaftaran (204).
- Admin membersihkan jadwal sementara (204), kemudian pembacaan menghasilkan 404.

Skrip demo menghapus jadwal sementara di blok `finally`, sehingga data contoh utama tidak perlu dihapus manual.

## 2. Unit test
Dari root repository:
```cmd
npm --prefix pertemuan-04/lampiran-kode-lengkap/backend test
```
Perintah ini menjalankan test Node.js yang tersedia pada backend. Catat hasil aktual dan test yang dilewati.

## 3. Uji integrasi MySQL
Buka CMD pada folder:
`pertemuan-04/lampiran-kode-lengkap/backend`

Jalankan:
```cmd
set RUN_DB_TESTS=1&& npm test
```

Test MySQL membuat dua akun uji dan satu jadwal kapasitas satu. Dua pendaftaran dijalankan bersamaan. Hasil yang diharapkan adalah tepat satu pendaftaran berhasil dan satu ditolak dengan status 409. Test juga memeriksa bahwa koneksi Prisma kedua melihat data yang sama dan penghapusan jadwal menjalankan cascade.

## 4. Bukti dan catatan
Simpan output terminal untuk demo dan test. Catat satu kasus berhasil dan satu kasus gagal dengan status aktual. Jangan mencantumkan token JWT lengkap pada screenshot atau laporan. Jangan commit `.env` atau data kredensial.

## File sumber yang dipelajari
- `backend/src/jadwal-service.js`
- `backend/src/app.js`
- `backend/prisma/schema.prisma`
- `backend/test/mysql.test.js`
- `backend/test/seed.test.js`
- `scripts/demo.mjs`

Source implementasi tidak disalin ulang ke P6 karena modul menyatakan pertemuan ini menggunakan implementasi akhir yang sama dan pembelajaran bergerak per fitur.
