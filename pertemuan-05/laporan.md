# Pertemuan 5 — CRUD, Validasi, dan Error

## Identitas
- Nama: Moh Andrian Maulana
- NIM: 2024520077
- Kelas: A
- Mata kuliah: Pemrograman Berbasis Platform

## Tujuan
Menerapkan operasi CRUD (Create, Read, Update, Delete) pada data jadwal, melakukan validasi input di sisi server, serta memberikan respons error yang konsisten. Implementasi menggunakan Express, Prisma, MySQL, dan Zod.

## Lokasi implementasi
Source code praktikum lengkap berada pada:
- `pertemuan-04/lampiran-kode-lengkap/backend/src/app.js` — route API, validasi, autentikasi, dan operasi CRUD jadwal.
- `pertemuan-04/lampiran-kode-lengkap/backend/src/errors.js` — kelas HttpError, pembungkus asyncRoute, dan middleware errorHandler.
- `pertemuan-04/lampiran-kode-lengkap/backend/src/jadwal-service.js` — logika perubahan jadwal dan aturan layanan.
- `pertemuan-04/lampiran-kode-lengkap/backend/prisma/schema.prisma` — model database dan relasi.
- `pertemuan-04/lampiran-kode-lengkap/scripts/demo.mjs` — demonstrasi alur API.

Modul P5 menggunakan implementasi akhir yang sama dengan P4. Oleh karena itu, source code tidak diduplikasi ke folder P5; bagian yang dipelajari ditunjukkan melalui lokasi file di atas.

## Konsep dan alur CRUD

| Operasi | Method dan endpoint | Fungsi | Status sukses |
|---|---|---|---|
| Create | POST `/api/v1/jadwal` | Membuat jadwal baru (khusus ADMIN) | 201 |
| Read daftar | GET `/api/v1/jadwal` | Membaca daftar jadwal | 200 |
| Read detail | GET `/api/v1/jadwal/:id` | Membaca satu jadwal | 200 |
| Update | PUT `/api/v1/jadwal/:id` | Mengubah judul dan kapasitas (khusus ADMIN) | 200 |
| Delete | DELETE `/api/v1/jadwal/:id` | Menghapus jadwal (khusus ADMIN) | 204 |

Request mutasi jadwal memerlukan token JWT pengguna dengan role ADMIN. Validasi dilakukan di server menggunakan Zod sehingga request dari curl atau aplikasi lain tetap diperiksa.

## Validasi input
- ID jadwal harus berupa bilangan bulat positif dalam rentang kolom Int.
- Judul dipangkas dengan trim, minimal 3 karakter dan maksimal 120 karakter.
- Kapasitas harus berupa angka bulat dari 1 sampai 500.
- Object request bersifat strict sehingga field tambahan ditolak.
- Query pencarian dibatasi maksimal 120 karakter; page dan limit harus berupa bilangan bulat positif dengan batas yang ditentukan schema.

Validasi yang gagal menghasilkan HTTP 400. ID valid yang tidak ditemukan menghasilkan 404. Konflik data unik menghasilkan 409.

## Penanganan error
Middleware `errorHandler` mengubah error menjadi respons JSON yang konsisten:
- ZodError → 400, input tidak valid.
- Prisma P2002 → 409, data sudah terdaftar.
- Prisma P2025 → 404, data tidak ditemukan.
- Prisma P2034 → 409, konflik transaksi.
- Error lain → 500 dengan pesan umum agar detail internal tidak dikirim ke client.

Fungsi `asyncRoute` meneruskan Promise rejection ke middleware error, sehingga error pada handler asynchronous tetap tertangani.

## Cara menjalankan
Prasyarat: MySQL dari Docker Compose sudah aktif dan migrasi serta seed P4 sudah dijalankan.

1. Jalankan backend dari folder `pertemuan-04/lampiran-kode-lengkap/backend` dengan `npm run dev`.
2. Biarkan terminal backend tetap aktif.
3. Dari root repository, jalankan demonstrasi:
   ```bash
   node pertemuan-04/lampiran-kode-lengkap/scripts/demo.mjs
   ```
4. Skrip demonstrasi memeriksa alur login, create, read, update, delete, dan read setelah delete.

## Rencana dan catatan pengujian

| Kasus | Input/aksi | Hasil yang diharapkan | Hasil aktual |
|---|---|---|---|
| Create berhasil | ADMIN mengirim judul dan kapasitas valid | 201 Created | Belum dicatat; jalankan demo |
| Read berhasil | GET daftar jadwal | 200 OK | Pengujian P4 sebelumnya menghasilkan 200 OK |
| Update berhasil | ADMIN mengirim judul dan kapasitas valid | 200 OK | Belum dicatat; jalankan demo |
| Delete berhasil | ADMIN menghapus ID jadwal uji | 204 No Content | Belum dicatat; jalankan demo |
| Read setelah delete | Membaca kembali ID yang dihapus | 404 Not Found | Belum dicatat; jalankan demo |
| Validasi gagal | Kapasitas 0, 501, pecahan, atau string | 400 Bad Request | Belum dicatat |
| JSON rusak | Mengirim body JSON tidak valid | 400 Bad Request | Belum dicatat |
| Akses tanpa role ADMIN | MAHASISWA mencoba mutasi jadwal | 403 Forbidden | Belum dicatat |

**Catatan:** hasil aktual yang belum dijalankan tidak ditulis sebagai berhasil. Lengkapi kolom tersebut setelah melakukan pengujian dan simpan screenshot/log pada folder bukti.

## Jawaban pertanyaan penjelasan kode

### 1. Dari mana input fitur berasal dan di mana diperiksa?
Input berasal dari request HTTP client, yaitu body JSON, parameter URL, dan query string. Body untuk jadwal diperiksa oleh `jadwalSchema` di `backend/src/app.js`; ID diperiksa oleh `idSchema`; sedangkan pencarian dan pagination diperiksa oleh `querySchema`. Validasi dilakukan di server sebelum operasi database dijalankan.

### 2. Fungsi mana yang mengubah data dan kapan respons ditampilkan?
Route POST memanggil `db.jadwal.create()` untuk membuat data. Route PUT memanggil `ubahJadwal()` dari `jadwal-service.js`. Route DELETE memanggil `db.jadwal.delete()`. Setelah operasi database berhasil, handler mengirim respons HTTP sesuai kontrak: 201, 200, atau 204. Jika operasi gagal, error diteruskan ke `errorHandler`.

### 3. Apa yang terjadi jika request gagal sebelum dan sesudah penyimpanan?
Jika validasi gagal sebelum penyimpanan, Zod menghasilkan error dan middleware mengirim 400; database tidak diubah. Jika operasi database gagal, misalnya record tidak ditemukan saat update atau delete, Prisma menghasilkan error yang diterjemahkan menjadi 404. Jika penyimpanan berhasil, server mengirim respons sukses. Client sebaiknya tidak menganggap perubahan berhasil sebelum menerima respons sukses dari server.

## Kesimpulan
P5 mempelajari CRUD jadwal, validasi data di server, pembatasan akses ADMIN, serta pemetaan error menjadi status HTTP yang konsisten. Source code implementasi dan skrip demonstrasi tersedia pada lampiran kode lengkap P4 yang dipakai berkelanjutan untuk P4–P16. Hasil pengujian yang belum dilakukan harus dilengkapi berdasarkan respons aktual, bukan perkiraan.

## Referensi
- Modul Pertemuan 5 — CRUD, Validasi & Error: https://pemrograman-platform.vercel.app/modul-praktikum/pertemuan-05-crud-validasi-dan-error.html
- Panduan Kode Lengkap: https://pemrograman-platform.vercel.app/lampiran-kode-lengkap/README.html


## Verifikasi dan bukti eksekusi

Workflow otomatis `.github/workflows/praktikum-p4-p6.yml` menjalankan test backend dan demo HTTP pada MySQL sementara. Demo memeriksa create 201, read 200, update 200, penolakan role 403, validasi 400, pendaftaran 201, duplikat 409, pembatalan 204, delete 204, dan read setelah delete 404. Hasil aktual P5 belum dinyatakan lulus sebelum workflow selesai.

Setelah workflow berjalan, buka tab **Actions** pada repository, pilih workflow **Verifikasi Praktikum P4-P6**, buka job backend, lalu unduh artifact `bukti-pengujian-p4-p6`. Simpan screenshot halaman ringkasan run dan log demo yang menampilkan status HTTP. Jangan menampilkan token JWT atau file `.env` pada bukti.
