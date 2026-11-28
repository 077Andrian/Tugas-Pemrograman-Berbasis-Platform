# Pertemuan 6 — Relasi & Transaksi Peserta

## Identitas
- Nama: Moh Andrian Maulana
- NIM: 2024520077
- Kelas: A
- Mata kuliah: Pemrograman Berbasis Platform

## Tujuan
Menerapkan pendaftaran mahasiswa ke jadwal dengan menjaga relasi data dan batas kapasitas ketika beberapa request berlangsung bersamaan. Praktikum membahas transaksi Serializable, pencegahan pendaftaran ganda, kelas penuh, retry konflik, pembatalan pendaftaran, dan integritas relasi database.

## Lokasi implementasi
Implementasi akhir digunakan bersama oleh beberapa pertemuan. Source code P6 sudah berada di lampiran kode lengkap P4, sehingga tidak disalin ulang:
- `pertemuan-04/lampiran-kode-lengkap/backend/src/jadwal-service.js` — fungsi `serializable`, `daftarPeserta`, dan `ubahJadwal`.
- `pertemuan-04/lampiran-kode-lengkap/backend/src/app.js` — endpoint pendaftaran, pembatalan, dan daftar peserta pengguna aktif.
- `pertemuan-04/lampiran-kode-lengkap/backend/prisma/schema.prisma` — relasi User, Jadwal, Peserta, unique constraint, index, dan cascade.
- `pertemuan-04/lampiran-kode-lengkap/backend/test/mysql.test.js` — uji integrasi dua request berebut satu kursi dan cascade.
- `pertemuan-04/lampiran-kode-lengkap/backend/test/seed.test.js` — uji seed yang dapat diulang.
- `pertemuan-04/lampiran-kode-lengkap/scripts/demo.mjs` — demonstrasi alur API pendaftaran.

## Alur pendaftaran peserta
1. Pengguna login dan memperoleh JWT.
2. Middleware autentikasi memverifikasi token. `userId` berasal dari `req.user.id`, bukan dari body request.
3. Endpoint `POST /api/v1/jadwal/:id/peserta` memanggil `daftarPeserta(db, jadwalId, req.user.id)`.
4. Fungsi `daftarPeserta` menjalankan pemeriksaan jadwal, pendaftaran ganda, jumlah peserta, dan kapasitas dalam transaksi yang sama.
5. Jika semua aturan terpenuhi, data pendaftaran dibuat. Jika jadwal tidak ada, respons 404; jika sudah terdaftar atau kelas penuh, respons 409.

## Transaksi dan retry
Fungsi `serializable(db, action)` menjalankan operasi menggunakan `db.$transaction(action, { isolationLevel: 'Serializable' })`. Transaksi dicoba maksimal tiga kali. Hanya error Prisma dengan kode `P2034` yang dicoba ulang. Error lain langsung diteruskan.

Pendekatan ini penting ketika dua mahasiswa mengirim pendaftaran pada saat bersamaan untuk satu kursi tersisa. Pemeriksaan jumlah peserta dan proses insert berada dalam transaksi yang sama sehingga dua request tidak sama-sama mengambil kursi terakhir.

## Constraint dan relasi database
Model `Peserta` memiliki relasi ke `Jadwal` dan `User`, constraint gabungan `@@unique([jadwalId, userId])`, serta index pada `userId`. Foreign key menggunakan `onDelete: Cascade`. Constraint unik menjadi lapisan perlindungan tambahan agar kombinasi jadwal dan pengguna tidak tercatat dua kali. Cascade menghapus pendaftaran terkait ketika jadwal atau pengguna dihapus.

## Endpoint terkait
| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/v1/jadwal/:id/peserta` | Mendaftarkan pengguna aktif ke jadwal |
| GET | `/api/v1/peserta/me` | Melihat pendaftaran milik pengguna aktif |
| DELETE | `/api/v1/jadwal/:id/peserta/me` | Membatalkan pendaftaran pengguna aktif |

## Cara menjalankan demonstrasi
Prasyarat: MySQL Docker aktif, migrasi dan seed P4 selesai, serta backend berjalan pada port 3000.

Dari root repository individu:
```cmd
node pertemuan-04/lampiran-kode-lengkap/scripts/demo.mjs
```

Skrip demo memeriksa health, autentikasi, akses role, validasi, pembuatan jadwal sementara, pendaftaran, penolakan pendaftaran kedua dengan 409, pembacaan pendaftaran sendiri, pembatalan, penghapusan jadwal sementara, dan hasil 404 setelah penghapusan.

## Pengujian otomatis
Unit test backend:
```cmd
npm --prefix pertemuan-04/lampiran-kode-lengkap/backend test
```

Uji integrasi MySQL di Windows CMD (jalankan dari folder backend):
```cmd
set RUN_DB_TESTS=1&& npm test
```

Uji MySQL memerlukan database lokal aktif. Test tersebut membuat dua pengguna dan jadwal dengan kapasitas satu, menjalankan dua pendaftaran bersamaan, memastikan hanya satu berhasil dan satu mendapat 409, memeriksa data melalui koneksi Prisma kedua, lalu memeriksa cascade setelah jadwal dihapus.

## Catatan hasil pengujian

| Kasus | Hasil yang diharapkan | Hasil aktual |
|---|---|---|
| Pendaftaran pertama | 201 Created | Belum dijalankan pada sesi P6 |
| Pendaftaran kedua oleh pengguna sama | 409 Conflict | Belum dijalankan pada sesi P6 |
| Kelas penuh | 409 Conflict | Belum dijalankan pada sesi P6 |
| Jadwal tidak ditemukan | 404 Not Found | Belum dijalankan pada sesi P6 |
| Membaca pendaftaran sendiri | 200 OK | Endpoint P4 pernah berhasil diakses setelah login; hasil P6 perlu dicatat kembali |
| Pembatalan pendaftaran | 204 No Content | Belum dijalankan pada sesi P6 |
| Dua request berebut satu kursi | Satu berhasil, satu 409 | Belum menjalankan uji integrasi MySQL |
| Penghapusan jadwal dan cascade | Pendaftaran terkait ikut terhapus | Belum menjalankan uji integrasi MySQL |

Hasil aktual pada tabel tidak dinyatakan berhasil sebelum perintah demo atau test dijalankan dan responsnya dicatat.

## Jawaban pertanyaan penjelasan kode

### 1. Dari mana input fitur ini berasal, dan di file mana input tersebut diperiksa?
ID jadwal berasal dari parameter URL `:id` dan divalidasi menggunakan `idSchema` di `backend/src/app.js`. Identitas pengguna berasal dari JWT yang diverifikasi middleware autentikasi dan tersedia sebagai `req.user.id`. Pengguna tidak dapat menentukan `userId` orang lain melalui body request. Pemeriksaan aturan pendaftaran berada di fungsi `daftarPeserta` pada `jadwal-service.js`.

### 2. Fungsi mana yang mengubah data atau state, dan kapan respons ditampilkan kepada pengguna?
Fungsi `daftarPeserta` memanggil `tx.peserta.create()` setelah jadwal ditemukan, pengguna belum terdaftar, dan kapasitas masih tersedia. Route mengirim respons 201 setelah transaksi berhasil. Pembatalan menggunakan `db.peserta.delete()` pada endpoint `DELETE /jadwal/:id/peserta/me` dan mengirim 204 setelah penghapusan selesai.

### 3. Apa yang terjadi jika request gagal sebelum penyimpanan dan sesudah penyimpanan?
Sebelum penyimpanan, jadwal tidak ditemukan menghasilkan 404, pendaftaran ganda atau kelas penuh menghasilkan 409, dan transaksi tidak membuat baris pendaftaran baru. Jika terjadi konflik transaksi Prisma P2034, fungsi `serializable` mencoba ulang maksimal tiga kali. Jika penyimpanan berhasil, route mengirim 201. Jika transaksi gagal setelah konflik berulang, error diteruskan ke middleware dan tidak dilaporkan sebagai pendaftaran berhasil.

## Kesimpulan
P6 menerapkan relasi peserta dengan pengguna dan jadwal serta menjaga kapasitas melalui transaksi Serializable. Pemeriksaan bisnis, unique constraint, foreign key, dan retry konflik bekerja sebagai lapisan perlindungan integritas data. Hasil akhir praktikum harus dibuktikan melalui demonstrasi API, unit test, dan uji integrasi MySQL.

## Referensi
- Modul Pertemuan 6 — Relasi & Transaksi Peserta: https://pemrograman-platform.vercel.app/modul-praktikum/pertemuan-06-relasi-dan-transaksi.html
- Panduan Kode Lengkap: https://pemrograman-platform.vercel.app/lampiran-kode-lengkap/README.html


## Verifikasi dan bukti eksekusi

Workflow otomatis `.github/workflows/praktikum-p4-p6.yml` menjalankan unit test dan mengaktifkan `RUN_DB_TESTS=1` untuk uji integrasi MySQL. Uji integrasi membuat dua pengguna dan jadwal dengan satu kursi, mengirim dua pendaftaran secara bersamaan, memeriksa hanya satu yang berhasil, memastikan satu ditolak dengan 409, memeriksa persistensi melalui koneksi Prisma kedua, serta menguji cascade.

Hasil aktual P6 belum dinyatakan lulus sebelum job integrasi selesai dengan status sukses. Setelah workflow berjalan, buka tab **Actions**, pilih workflow **Verifikasi Praktikum P4-P6**, buka job backend, lalu unduh artifact `bukti-pengujian-p4-p6`. Simpan screenshot ringkasan run dan log uji integrasi. Jangan menampilkan token JWT atau file `.env` pada bukti.
