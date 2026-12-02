# Dokumentasi Pengujian CRUD Inventaris

## Pengujian melalui antarmuka aplikasi

Berdasarkan screenshot pengujian aplikasi pada `http://localhost:3000`, hasil pengujian manual adalah:

| Fitur | Hasil | Bukti yang terlihat |
|---|---|---|
| Create | Berhasil | Barang baru berhasil ditambahkan dan jumlah data menjadi 5. |
| Read | Berhasil | Daftar inventaris tampil dengan nama, kategori, stok, harga, dan nilai stok. |
| Update | Berhasil | Stok barang Beard board berubah dari 4 menjadi 9. |
| Delete | Berhasil | Barang berhasil dihapus dan jumlah data kembali menjadi 4. |

Status koneksi pada antarmuka menunjukkan **API terhubung**.

## Pengujian otomatis

Perintah yang digunakan:

```bash
npm test
```

Hasil percobaan terakhir:
- Satu pengujian API CRUD dan validasi dinyatakan berhasil.
- Proses test runner kemudian gagal karena `EADDRINUSE: address already in use :::3000`.
- Penyebab yang teridentifikasi adalah port 3000 masih digunakan oleh proses server aplikasi yang berjalan.

Pengujian otomatis perlu diulang setelah server yang menggunakan port 3000 dihentikan. Karena itu, dokumentasi ini tidak menyatakan seluruh pengujian otomatis telah lulus.

## Cara mengulang pengujian otomatis

1. Hentikan server aplikasi pada terminal yang menjalankan `npm run dev` dengan menekan `Ctrl + C`.
2. Dari folder `tugas-crud-inventaris`, jalankan:

```bash
npm test
```

3. Setelah pengujian selesai, jalankan kembali aplikasi dengan `npm run dev`.
