# Panduan Penggunaan GaransiTech

Panduan ini ditujukan untuk admin toko yang mencatat garansi, menangani klaim, dan mengelola servis berbayar. Pelanggan dan vendor tidak login ke aplikasi.

## 1. Masuk ke aplikasi

1. Buka alamat aplikasi yang diberikan pengelola.
2. Masuk menggunakan email dan password admin.
3. Jika akun belum tersedia, gunakan registrasi hanya pada instalasi yang memang mengizinkan pembuatan akun. Pada sistem produksi, mintalah akun kepada pengelola.
4. Gunakan **Logout** setelah selesai, terutama pada komputer bersama.

![Halaman masuk GaransiTech](images/01-login.png)

Jika login ditolak, pastikan alamat email dan password benar atau hubungi pengelola. Jangan membagikan password maupun token akses.

## 2. Siapkan data sebelum mendaftarkan garansi

Ikuti urutan ini agar relasi data benar:

1. **Pelanggan** — catat nama, nomor telepon, dan alamat bila diperlukan.
2. **Vendor** — catat nama vendor serta kontak yang dapat dihubungi.
3. **Produk** — buat jenis produk dan pilih vendornya.
4. **Unit produk** — pilih pelanggan dan produk, lalu masukkan serial number. Serial number harus unik.

Contoh tampilan halaman pelanggan:

![Daftar pelanggan](images/03-pelanggan.png)

Tampilan Vendor, Produk, dan Unit Produk menggunakan struktur daftar yang serupa. Gunakan tombol tambah pada masing-masing halaman, lalu lengkapi field wajib pada formulir.

![Daftar vendor](images/04-vendor.png)

![Daftar produk](images/05-produk.png)

![Daftar unit produk](images/06-unit-produk.png)

Aplikasi mencatat unit yang perlu dilacak garansinya; aplikasi bukan kasir dan tidak membutuhkan input seluruh transaksi penjualan.

## 3. Registrasikan dan pantau garansi

1. Buka menu **Garansi**.
2. Pilih unit produk yang sudah dicatat.
3. Masukkan tanggal mulai dan tanggal berakhir. Tanggal akhir tidak boleh lebih awal daripada tanggal mulai.
4. Tambahkan catatan jika diperlukan, lalu simpan.
5. Catat kode garansi yang dibuat otomatis dan gunakan pencarian untuk menemukan data kembali.

![Daftar garansi produk](images/07-garansi.png)

Status dihitung otomatis: **Aktif**, **Akan berakhir** (dalam 30 hari terakhir secara default), atau **Berakhir**. Masa peringatan dapat diubah oleh pengelola server. Unit yang sama hanya boleh memiliki satu masa garansi.

## 4. Catat dan proses klaim

1. Cari garansi atau unit yang sesuai sebelum membuat klaim.
2. Buka menu **Klaim**, buat klaim dengan tanggal klaim dan deskripsi kerusakan. Pastikan tanggal klaim berada dalam masa garansi.
3. Status awal adalah **Diterima**. Kode klaim dan riwayat status dibuat oleh sistem.
4. Jika barang fisik sudah diterima dari pelanggan, catat tanggal serta kondisi penerimaan di detail klaim. Unduh **Bukti Penerimaan** untuk diberikan kepada pelanggan. Bukti penerimaan bukan persetujuan klaim.
5. Saat mengirim barang ke vendor, ubah status menjadi **Diteruskan ke Vendor** dan isi tanggal pengiriman, jasa ekspedisi, serta nomor resi.
6. Unggah foto kondisi barang berformat JPG/PNG (maksimal 5 MB), lalu unduh PDF **Bukti Pengiriman Vendor** untuk vendor dan arsip toko.
7. Perbarui status menjadi **Diproses Vendor**, lalu **Selesai** atau **Ditolak** sesuai hasil penanganan. Saat selesai, isi tanggal dan catatan penyelesaian.

![Daftar klaim garansi](images/08-klaim.png)

Alur status:

```text
Diterima → Diteruskan ke Vendor → Diproses Vendor → Selesai
   └──────────────────────────────────────────────→ Ditolak
```

Status akhir tidak dapat diubah. Setiap perpindahan status memerlukan catatan dan tersimpan pada riwayat klaim.

## 5. Gunakan bantuan suara dan AI secara aman

1. Pada form klaim, mulai perekaman dan izinkan akses mikrofon jika browser meminta.
2. Hentikan rekaman untuk mengirim audio ke server transkripsi lokal.
3. Bila transkripsi dan rangkuman tersedia, baca hasilnya, koreksi kesalahan, lalu masukkan poin yang benar ke deskripsi kerusakan.
4. Jangan menganggap rangkuman sebagai diagnosis teknis atau keputusan klaim. Keputusan tetap dibuat admin.
5. Jika fitur tidak tersedia atau hasilnya keliru, tulis deskripsi secara manual. Proses klaim tetap dapat dilakukan tanpa AI.

Audio diproses lokal oleh Whisper.cpp. Jika rangkuman Gemini digunakan, teks transkrip dikirim ke Google Gemini; jangan masukkan informasi sensitif yang tidak diperlukan dan selalu tinjau hasilnya sebelum menyimpan.

## 6. Buat permintaan servis berbayar

Gunakan menu **Servis Berbayar** untuk perangkat tanpa garansi aktif atau perangkat yang belum terdaftar.

![Halaman servis berbayar](images/09-servis.png)

- **Unit terdaftar:** pilih unit tanpa garansi aktif, masukkan keluhan, lalu isi estimasi dan vendor bila sudah diketahui.
- **Perangkat belum terdaftar:** catat nama dan telepon pelanggan, nama perangkat, serial number bila ada, serta keluhan. Sistem tidak membuat unit atau garansi palsu.
- Perbarui estimasi, vendor, catatan, dan status sesuai komunikasi dengan pelanggan.
- Status servis: **Diminta**, **Diberi Estimasi**, **Disetujui**, **Dalam Proses**, **Selesai**, atau **Dibatalkan**.

Unit dengan garansi aktif tidak dapat dibuatkan permintaan servis berbayar; gunakan alur klaim garansi.

## 7. Dashboard, pencarian, dan laporan

- Gunakan dashboard untuk melihat ringkasan status garansi dan klaim.

![Dashboard ringkasan](images/02-dashboard.png)

- Gunakan kolom pencarian pada daftar pelanggan, vendor, produk, unit, garansi, dan klaim.
- Gunakan menu laporan untuk menyaring garansi, klaim, atau servis berdasarkan periode dan status.

![Halaman laporan](images/10-laporan.png)

- Activity log tersedia untuk menelusuri aktivitas admin jika menu tersebut diaktifkan.

## 8. Pemecahan masalah

| Kendala | Yang dapat dilakukan |
| --- | --- |
| Sesi berakhir atau halaman mengembalikan 401 | Login kembali. |
| Data tidak tersimpan | Periksa field wajib, relasi pilihan, dan format tanggal. Baca pesan validasi pada form. |
| Serial number sudah digunakan | Cari unit yang sudah terdaftar dan perbarui data yang benar. |
| Unit tidak dapat dihapus | Periksa apakah unit sudah memiliki garansi atau riwayat servis. |
| Perekaman tidak berjalan | Izinkan mikrofon pada browser atau masukkan deskripsi secara manual. |
| Transkripsi tidak tersedia | Pengelola perlu memeriksa binary/model Whisper.cpp dan FFmpeg di server. |
| Rangkuman AI gagal | Pengelola perlu memeriksa `GEMINI_API_KEY`; lanjutkan dengan poin manual. |
| PDF pengiriman gagal dibuat | Pastikan data pengiriman dan foto sudah ada serta ekstensi PHP GD aktif pada server. |

Untuk kendala server atau akun, hubungi pengelola aplikasi dan sertakan kode klaim/garansi yang relevan. Hindari mengirim password, token, atau API key.
