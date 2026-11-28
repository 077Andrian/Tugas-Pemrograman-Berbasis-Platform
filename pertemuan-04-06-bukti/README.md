# Bukti Pengujian P4–P6

Bukti eksekusi dibuat dari workflow GitHub Actions `.github/workflows/praktikum-p4-p6.yml`, bukan dari output yang direkayasa.

Setelah commit workflow masuk ke branch `main`:

1. Buka tab **Actions** pada repository.
2. Pilih workflow **Verifikasi Praktikum P4-P6** dan buka run terbaru.
3. Pastikan status job **backend** berwarna hijau (Success). Jika merah, baca log kegagalan dan jangan tulis pengujian lulus.
4. Unduh artifact **bukti-pengujian-p4-p6**. Artifact berisi log demo API dan log server.
5. Ambil screenshot halaman ringkasan run yang menampilkan status Success, serta screenshot log yang menampilkan status HTTP dari demo.
6. Letakkan screenshot asli pada folder ini dengan nama:
   - `01-actions-success.png`
   - `02-api-demo.png`
   - `03-mysql-integration.png`

## Status saat folder ini dibuat

Screenshot belum dilampirkan karena workflow belum dijalankan dari commit yang memuat konfigurasi ini. Folder ini sengaja tidak diisi gambar tiruan. Hasil pengujian lokal P4 yang sudah tercatat dirangkum di `../laporan.md`; hasil P5/P6 harus mengikuti output workflow yang sebenarnya.

Jangan memasukkan token JWT, password pribadi, atau file `.env` ke screenshot maupun repository.
