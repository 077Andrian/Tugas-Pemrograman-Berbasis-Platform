# Pertemuan 04 — Database, Migrasi, dan Seed

## Identitas

- Nama: Moh Andrian Maulana
- NIM: 2024520077
- Kelas: A
- Mata kuliah: Pemrograman Berbasis Platform

## Tujuan Praktikum

Mengganti penyimpanan data sementara berbasis array JavaScript dengan database MySQL agar data akun, jadwal, dan pendaftaran tetap tersimpan meskipun server dihentikan. Praktikum menggunakan Prisma ORM untuk mendefinisikan struktur database, menjalankan migrasi, dan mengisi data awal melalui seed.

## Materi yang Dipelajari

1. **MySQL** sebagai sistem basis data relasional untuk menyimpan data aplikasi.
2. **Prisma ORM** sebagai penghubung antara aplikasi Node.js dan database.
3. **Schema Prisma** untuk mendefinisikan model, tipe data, kunci utama, kunci unik, dan relasi.
4. **Migration** untuk menerapkan perubahan struktur database ke MySQL.
5. **Seed** untuk memasukkan data awal berdasarkan fixture.
6. **Bcrypt** untuk melakukan hashing password sebelum disimpan.
7. **Koneksi database** melalui satu instance Prisma Client yang digunakan bersama oleh aplikasi.

## Struktur Database

Berdasarkan modul, database memiliki tiga model utama:

- **User** menyimpan NIM, nama, passwordHash, dan role. NIM bersifat unik. Role memiliki nilai bawaan `MAHASISWA`.
- **Jadwal** menyimpan judul dan kapasitas kegiatan.
- **Peserta** menghubungkan User dengan Jadwal melalui `userId` dan `jadwalId`.

Model Peserta memiliki aturan unik gabungan `(jadwalId, userId)`, sehingga satu pengguna tidak dapat mendaftar lebih dari satu kali pada jadwal yang sama. Relasi ke User dan Jadwal menggunakan foreign key dengan penghapusan berantai (`onDelete: Cascade`).

## Fungsi Berkas Penting

| Berkas | Fungsi |
|---|---|
| `backend/prisma/schema.prisma` | Mendefinisikan datasource MySQL, generator Prisma Client, model, enum, dan relasi |
| `backend/prisma/seed.js` | Menjalankan fungsi seed dan menutup koneksi Prisma setelah selesai |
| `backend/prisma/seed-data.js` | Membaca fixture, melakukan hashing password, dan memasukkan data awal dalam transaksi |
| `backend/prisma/fixtures.json` | Menyediakan data contoh akun, jadwal, dan pendaftaran |
| `backend/src/db.js` | Membuat satu instance PrismaClient untuk digunakan aplikasi |
| `backend/src/server.js` | Menghubungkan database sebelum server menerima request dan menutup koneksi saat proses dihentikan |

## Data Awal Seed

Modul menyediakan data fiktif berupa:

- 3 akun: satu akun ADMIN dan dua akun MAHASISWA.
- 6 jadwal demo dengan ID 1001 sampai 1006.
- 2 contoh pendaftaran.

Password pada fixture diproses menggunakan `bcrypt.hash` sebelum disimpan sebagai `passwordHash`. Fungsi seed menggunakan `upsert` dan transaksi dengan tingkat isolasi `Serializable`. Data akun dan jadwal yang sudah ada tidak ditimpa karena bagian `update` dikosongkan. Pendaftaran hanya ditambahkan jika belum ada dan kapasitas jadwal masih tersedia.

## Perbedaan Generate, Migration, dan Seed

- `npm run generate` membuat Prisma Client berdasarkan schema.
- `npm run db:deploy` menjalankan berkas migrasi SQL yang sudah tersedia.
- `npm run db:migrate -- --name nama_perubahan` digunakan ketika mengembangkan perubahan schema dan membuat migrasi baru.
- `npm run db:seed` menjalankan pengisian data awal dari fixture.

Menjalankan generate saja tidak membuat tabel di database. Pembuatan atau perubahan tabel dilakukan melalui migration.

## Langkah Menjalankan Praktikum

Semua perintah berikut dijalankan sesuai urutan dari root repository kode lengkap, kecuali jika terdapat perintah `cd`.

```bash
cd lampiran-kode-lengkap
docker compose up -d --wait
cd backend
npm install
cp .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Salin hasil perintah pembuat secret ke variabel `JWT_SECRET` pada file `.env`. Setelah konfigurasi environment selesai, jalankan:

```bash
npm run generate
npm run db:deploy
npm run db:seed
npm run dev
```

Backend menggunakan port 3000. Database MySQL diakses dari host melalui port 3307 yang diteruskan ke port 3306 di dalam container. Konfigurasi koneksi harus mengikuti nilai pada file `.env.example` dan konfigurasi Docker Compose dari paket kode lengkap.

## Pengujian dan Verifikasi

### Hasil yang sudah pernah dijalankan pada lingkungan lokal

Catatan berikut berasal dari sesi praktikum sebelumnya dan tidak boleh disamakan dengan hasil CI terbaru:

| Kasus | Hasil aktual yang tercatat | Status |
|---|---|---|
| Docker MySQL | Container berjalan dan berstatus healthy pada host port 3307 | Berhasil |
| Prisma Client | `npm run generate` menghasilkan Prisma Client 6.19.3 | Berhasil |
| Migrasi database | `npm run db:deploy` menerapkan migrasi `202611180001_init` | Berhasil |
| Seed database | `npm run db:seed` mengisi 3 akun, 6 jadwal, dan contoh pendaftaran | Berhasil |
| Baca daftar jadwal | `GET http://localhost:3000/api/v1/jadwal` menghasilkan HTTP 200 dan 6 jadwal | Berhasil |
| Login mahasiswa | `POST /api/v1/auth/login` dengan akun seed mahasiswa menghasilkan HTTP 200 | Berhasil |
| Pendaftaran milik pengguna | `GET /api/v1/peserta/me` dengan token login menghasilkan respons berhasil | Berhasil |
| Health check | Belum ada catatan hasil aktual pada sesi sebelumnya | Belum diverifikasi |
| Seed berulang dan persistensi setelah restart | Belum ada catatan hasil aktual | Belum diverifikasi |
| Backend ketika MySQL mati | Belum ada catatan hasil aktual | Belum diverifikasi |

### Pengujian otomatis dan bukti

Workflow `.github/workflows/praktikum-p4-p6.yml` disiapkan untuk menjalankan migrasi, seed dua kali, test backend, uji integrasi MySQL, dan demo API pada MySQL sementara. Setelah workflow selesai, log dan output demo tersedia sebagai artifact `bukti-pengujian-p4-p6` pada tab Actions repository. Status CI baru boleh ditulis lulus setelah run berstatus sukses.

| Kasus | Hasil yang diharapkan | Hasil aktual |
|---|---|---|
| Health check | HTTP 200 dan JSON status ok | Menunggu hasil workflow |
| Seed dua kali | Tidak menggandakan akun/jadwal/peserta | Menunggu hasil workflow |
| API dengan database | API tersambung setelah migrasi dan seed | Menunggu hasil workflow |
| Database tidak tersedia | Server gagal tersambung sebelum menerima request | Belum diuji |

Bukti terminal lokal dan screenshot halaman Actions harus diambil dari hasil yang benar-benar muncul. Jangan mengisi status lulus berdasarkan hasil yang diharapkan.

## Latihan dan Analisis

1. **Mengapa NIM diberi atribut unique?**  
   Karena NIM digunakan sebagai identitas akun. Aturan unique pada database mencegah dua akun memiliki NIM yang sama, termasuk ketika beberapa request terjadi secara bersamaan.

2. **Mengapa pasangan jadwalId dan userId dibuat unik?**  
   Karena satu pengguna hanya boleh terdaftar satu kali pada jadwal yang sama. Aturan ini dijaga langsung oleh database melalui unique constraint gabungan.

3. **Mengapa password harus di-hash?**  
   Agar password asli tidak disimpan secara langsung di database. Pada implementasi ini, hashing dilakukan menggunakan bcrypt sebelum data akun dibuat.

4. **Mengapa seed menggunakan upsert dengan update kosong?**  
   Agar data yang sudah ada tidak ditimpa ketika seed dijalankan kembali. Akun yang password-nya sudah diubah, misalnya, tetap mempertahankan nilai yang tersimpan.

5. **Apa perbedaan generate dan migration?**  
   Generate membuat Prisma Client dari schema, sedangkan migration menerapkan perubahan struktur tabel ke database. Karena itu generate saja tidak cukup untuk membuat tabel.

## Kesimpulan

Pertemuan 04 membahas perpindahan penyimpanan data dari array sementara ke MySQL menggunakan Prisma ORM. Schema mendefinisikan model dan relasi, migration menerapkan struktur database, sedangkan seed menyediakan data awal secara aman dan dapat dijalankan berulang. Koneksi database dikelola melalui satu Prisma Client yang digunakan bersama oleh aplikasi. Keberhasilan implementasi dan pengujian masih perlu dibuktikan melalui pelaksanaan langkah praktikum serta pencatatan hasil aktual.

## Referensi

1. Modul Praktikum Pemrograman Berbasis Platform, Pertemuan 04 — Database, Migrasi & Seed.
2. Panduan Menjalankan Kode Lengkap: https://pemrograman-platform.vercel.app/lampiran-kode-lengkap/README.html
3. Panduan API dan Database Praktikum: https://pemrograman-platform.vercel.app/modul-praktikum/api-dan-database-praktikum.html
