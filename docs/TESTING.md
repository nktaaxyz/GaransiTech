# Test Plan QA GaransiTech

Dokumen ini adalah panduan eksekusi pengujian fungsional dan regresi GaransiTech untuk QA. Skenario diturunkan dari kebutuhan pada [PRD](../PRD.md), alur pengguna pada [Panduan Pengguna](./PANDUAN_PENGGUNA.md), dan fitur yang tersedia di aplikasi. Pengujian dilakukan sebagai **Admin Toko**; customer dan vendor tidak memiliki akun aplikasi.

> **Penting:** dokumen ini berisi rencana dan kasus uji, bukan klaim bahwa semua kasus sudah dijalankan atau lulus. Isi hasil eksekusi pada tabel di bagian akhir setiap siklus pengujian.

## 1. Informasi dokumen

| Item | Keterangan |
| --- | --- |
| Produk | GaransiTech — sistem manajemen garansi, klaim, dan servis berbayar |
| Peran yang diuji | Admin Toko |
| Jenis pengujian | Fungsional, integrasi API, regresi UI, validasi, dan smoke test |
| Browser target | Browser modern berbasis Chromium, Firefox, dan Safari bila tersedia |
| Prioritas | P0 kritis, P1 tinggi, P2 normal/opsional |
| Pemilik hasil | QA / tester yang menjalankan kasus |

## 2. Tujuan, cakupan, dan strategi

### Tujuan

1. Memastikan alur utama admin berjalan dari pencatatan data hingga klaim atau servis selesai.
2. Memastikan aturan bisnis penting ditegakkan oleh backend, bukan hanya oleh tampilan.
3. Memastikan data relasi dan riwayat tetap konsisten setelah create, update, status transition, dan delete yang ditolak.
4. Memeriksa dokumen PDF, filter laporan, serta penanganan kegagalan fitur opsional.
5. Menyediakan hasil uji yang dapat direproduksi dan bukti yang aman untuk defect.

### Cakupan fitur

- Login, logout, token, dan proteksi halaman/API.
- Customer, vendor, product, dan product unit.
- Registrasi, pencarian, filter, dan masa berlaku warranty.
- Pembuatan claim, perubahan status, catatan, riwayat, bukti penerimaan, bukti pengiriman, dan foto.
- Paid service untuk unit yang memenuhi syarat dan perangkat yang belum terdaftar.
- Dashboard, pencarian, dan laporan periode.
- Perekaman/transkripsi suara dan rangkuman transkrip jika konfigurasi pendukung tersedia.
- Tampilan UI, validasi, loading, empty, error, dan success state.

### Di luar cakupan

- Pembayaran, kasir, atau seluruh transaksi penjualan.
- Portal customer/vendor, login customer/vendor, dan pengajuan klaim mandiri.
- Pengiriman barang atau dokumen melalui ekspedisi, email, WhatsApp, atau SMS.
- Ketepatan diagnosis kerusakan atau keputusan klaim oleh AI.
- Uji beban/performa berskala produksi dan audit keamanan penetrasi.

### Strategi

- Jalankan backend automated test untuk pemeriksaan cepat aturan dan API.
- Jalankan lint dan build frontend untuk pemeriksaan kualitas/build, bukan sebagai pengganti UI test.
- Jalankan kasus manual pada UI menggunakan akun/data khusus QA.
- Jalankan alur end-to-end di database pengujian/staging setelah kasus modul selesai.
- Untuk dependency opsional (Whisper.cpp, FFmpeg, Gemini, GD), pisahkan hasil: **Pass**, **Fail**, **Blocked**, atau **Not Run** sesuai keadaan lingkungan.

## 3. Lingkungan dan cara menjalankan

### Persiapan

1. Catat URL frontend/backend, commit atau build, OS, browser dan versinya.
2. Gunakan instalasi lokal atau staging yang tidak menyimpan data produksi.
3. Buat akun admin khusus QA. Akun registrasi pada instalasi publik sebaiknya dibuat hanya jika kebijakan lingkungan mengizinkannya.
4. Pastikan frontend dapat menghubungi backend dan CORS dikonfigurasi untuk origin frontend yang dipakai.
5. Untuk bukti pengiriman PDF bergambar, aktifkan ekstensi PHP GD.
6. Untuk transkripsi, siapkan FFmpeg, binary `whisper-cli`, dan model Whisper multibahasa yang mendukung bahasa Indonesia.
7. Untuk rangkuman, siapkan `GEMINI_API_KEY` di backend test/staging. Hasil transkrip dikirim ke Gemini jika fitur ini digunakan; jangan gunakan audio berisi data pribadi.
8. Catat konfigurasi fitur opsional tanpa menyalin nilai API key, token, password, atau secret.

### Pemeriksaan otomatis

Jalankan dari PowerShell pada root repository. Pastikan proses backend test dan frontend build selesai dengan exit code sukses.

```powershell
Set-Location backend
php artisan test

Set-Location ..\frontend
npm run lint
npm run build
```

Backend PHPUnit diarahkan ke SQLite in-memory (`:memory:`) pada konfigurasi test. Jangan mengganti konfigurasi ini ke database berisi data penting. Frontend saat ini menyediakan lint dan production build, tetapi belum mendeklarasikan test runner UI/unit di `package.json`.

### Browser dan viewport minimum

- Desktop: lebar sekitar 1366 px atau lebih.
- Mobile: lebar sekitar 390 px.
- Utamakan browser yang digunakan pengguna sasaran; catat versi persisnya.
- Jika hanya satu browser tersedia, tandai browser lain **Not Run**, jangan dianggap lulus.

## 4. Data uji yang disarankan

Gunakan awalan unik `QA-<tanggal>-<inisial>` pada nama/serial agar data mudah dicari. Contoh di bawah bersifat fiktif.

| Entitas | Contoh data |
| --- | --- |
| Customer | `QA-20261207-Ani`, telepon `081200000101`, alamat `Jl. Uji 1` |
| Vendor | `QA-20261207-Vendor`, contact `QA Kontak`, telepon `081200000102`, email `vendor.qa@example.test` |
| Product | `QA Router AX`, kategori `Network`, vendor QA di atas |
| Product unit | Serial `QA-SN-20261207-001`, relasi ke customer dan product QA |
| Warranty aktif | Mulai sebelum/sama dengan tanggal hari ini, berakhir lebih dari 30 hari kemudian |
| Warranty akan berakhir | Berakhir 30 hari kalender dari tanggal hari ini; uji juga batas 31 hari dan 29 hari |
| Warranty expired | Berakhir sebelum tanggal hari ini |
| Claim | Deskripsi `QA: perangkat restart saat digunakan`, tanggal klaim dalam periode garansi |
| Foto evidence | Gambar dummy JPG dan PNG; siapkan ukuran tepat 5 MB dan lebih dari 5 MB |
| Paid service standalone | Customer `QA Servis Mandiri`, perangkat `QA Switch`, serial opsional kosong, keluhan `QA: tidak menyala` |

Gunakan data yang masih berlaku sesuai tanggal eksekusi. Untuk tanggal batas warranty, perhatikan timezone server dan nilai konfigurasi `WARRANTY_EXPIRING_DAYS`. Jangan mengubah jam sistem produksi demi pengujian.

### Ketentuan data dan cleanup

- Setiap eksekusi memakai serial number, kode referensi, dan nama unik.
- Jangan menghapus database bersama atau menjalankan reset/migrate:fresh pada lingkungan yang datanya bukan khusus test.
- Setelah pengujian, hapus hanya data QA yang memang tidak memiliki relasi terproteksi dan telah disetujui pengelola lingkungan.
- Data berelasi yang tidak dapat dihapus adalah hasil uji yang diharapkan; catat ID-nya untuk cleanup terkontrol.

## 5. Prioritas, status, dan kriteria kegagalan

- **P0 — Kritis:** akses tanpa autentikasi, data salah/duplikat, klaim di luar garansi, servis berbayar pada garansi aktif, transisi status ilegal, atau hilangnya riwayat.
- **P1 — Tinggi:** dokumen salah/tidak terbentuk, validasi/filter/report salah, atau tugas inti UI terhambat.
- **P2 — Normal/opsional:** gangguan fitur bantuan AI, kosmetik, atau kompatibilitas yang tidak menghalangi tugas utama.

Status hasil:

- **Pass:** hasil aktual memenuhi semua kriteria penerimaan kasus.
- **Fail:** hasil aktual menyimpang; buat defect dengan langkah reproduksi.
- **Blocked:** tidak dapat dijalankan karena dependency/lingkungan/prasyarat.
- **Not Run:** belum dijalankan pada siklus ini.

Kegagalan pada hasil yang diharapkan tidak boleh ditandai Pass hanya karena UI menampilkan pesan sukses. Periksa juga daftar/detail, riwayat, dan data yang berubah.

## 6. Acuan tampilan aplikasi

Gambar berikut membantu QA menemukan halaman yang diuji. Screenshot berasal dari keadaan daftar kosong; gambar adalah acuan tata letak, bukan hasil kelulusan test.

![Halaman customer](images/03-pelanggan.png)

![Halaman warranty](images/07-garansi.png)

![Halaman claim](images/08-klaim.png)

![Halaman paid service](images/09-servis.png)

## 7. Kasus uji manual

### 7.1 Autentikasi dan akses

#### AUTH-01 — Login admin valid

- **Prioritas:** P0
- **Prasyarat:** akun QA aktif; belum login.
- **Langkah:**
  1. Buka URL frontend dan halaman Login.
  2. Masukkan email serta password akun QA yang valid.
  3. Tekan tombol masuk.
  4. Buka halaman Dashboard dan satu halaman data, misalnya Customer.
- **Hasil yang diharapkan:** login berhasil; diarahkan ke aplikasi; data dapat dimuat; tidak ada error autentikasi di UI.

#### AUTH-02 — Password salah dan kredensial kosong

- **Prioritas:** P0
- **Prasyarat:** belum login.
- **Langkah:** uji password salah untuk email QA, email/password kosong, dan format email tidak valid.
- **Hasil yang diharapkan:** login ditolak; pesan cukup jelas dan tidak membocorkan apakah akun tertentu terdaftar; form tetap dapat diperbaiki; tidak ada sesi admin yang terbentuk.

#### AUTH-03 — Proteksi halaman dan API tanpa token

- **Prioritas:** P0
- **Prasyarat:** logout atau gunakan sesi browser privat baru.
- **Langkah:**
  1. Masukkan URL langsung ke halaman internal seperti `/customers`.
  2. Coba akses endpoint data tanpa token melalui REST client QA.
- **Hasil yang diharapkan:** halaman mengarahkan ke login atau meminta autentikasi; API menolak request tanpa token; tidak ada data customer/vendor/unit yang bocor.

#### AUTH-04 — Logout dan token yang dicabut

- **Prioritas:** P0
- **Prasyarat:** sudah login.
- **Langkah:** pilih Logout, kemudian coba buka halaman internal; bila pengujian API dilakukan, ulangi request menggunakan token sesi yang tadi dipakai.
- **Hasil yang diharapkan:** token dihapus dari sesi UI dan dicabut di backend; halaman internal tidak lagi bisa digunakan sebelum login kembali.

#### AUTH-05 — Masa berlaku sesi / respons 401

- **Prioritas:** P1
- **Prasyarat:** sesi QA dapat dibuat tidak valid dengan cara yang disetujui (misalnya logout, bukan mengubah data produksi).
- **Langkah:** saat sesi sudah tidak valid, muat ulang halaman atau lakukan aksi yang memanggil API.
- **Hasil yang diharapkan:** UI menangani 401 secara eksplisit, meminta login ulang, dan tidak menampilkan respons gagal sebagai data sukses.

### 7.2 Data master dan unit produk

#### DATA-01 — CRUD customer dan pencarian

- **Prioritas:** P0
- **Prasyarat:** login; customer QA belum ada.
- **Langkah:** buat customer dengan nama/telepon valid; cari berdasarkan nama dan telepon; buka detail; ubah alamat; simpan.
- **Hasil yang diharapkan:** record muncul sekali, hasil pencarian sesuai, detail menampilkan perubahan tersimpan setelah refresh.

#### DATA-02 — Validasi customer

- **Prioritas:** P1
- **Prasyarat:** login dan form customer terbuka.
- **Langkah:** simpan dengan nama kosong, lalu telepon kosong; uji format/ukuran input yang ditolak bila batasnya ditampilkan pada form.
- **Hasil yang diharapkan:** field wajib ditandai; request tidak membuat record parsial; nilai yang sudah dimasukkan tidak hilang tanpa alasan.

#### DATA-03 — CRUD vendor dan validasi

- **Prioritas:** P0
- **Prasyarat:** login; vendor QA belum ada.
- **Langkah:** buat vendor valid; cari nama/contact/email; ubah nomor telepon; uji nama kosong dan email tidak valid; buka detail.
- **Hasil yang diharapkan:** data valid tersimpan dan dapat dicari; input wajib/format email invalid ditolak dengan pesan terkait.

#### DATA-04 — CRUD produk dan relasi vendor

- **Prioritas:** P0
- **Prasyarat:** vendor QA sudah dibuat.
- **Langkah:** buat produk dengan vendor QA; buka detail; ubah nama/kategori/vendor; coba simpan tanpa nama dan dengan vendor yang tidak valid.
- **Hasil yang diharapkan:** relasi vendor yang dipilih ditampilkan dengan benar; input invalid ditolak; produk tidak kehilangan relasi yang valid saat gagal simpan.

#### DATA-05 — Product unit dan serial unik

- **Prioritas:** P0
- **Prasyarat:** customer dan product QA sudah dibuat.
- **Langkah:** buat unit dengan serial unik; cari menggunakan serial/customer/product; coba buat unit kedua dengan serial sama; coba serial kosong dan relasi customer/product tidak tersedia.
- **Hasil yang diharapkan:** unit pertama tampil dengan relasi benar; duplikat/relasi invalid ditolak; data pertama tetap utuh.

#### DATA-06 — Aturan hapus data berelasi

- **Prioritas:** P0
- **Prasyarat:** siapkan customer dengan unit, vendor dengan product, product dengan unit, serta unit yang memiliki warranty/riwayat servis.
- **Langkah:** coba hapus setiap entitas yang masih direferensikan; kemudian verifikasi daftar/detail dan relasi turunannya.
- **Hasil yang diharapkan:** penghapusan yang akan merusak referensi ditolak dengan pesan jelas; record dan histori tetap ada. Jangan menganggap konfirmasi UI sebagai pengganti validasi server.

### 7.3 Warranty

#### WAR-01 — Registrasi warranty valid dan kode unik

- **Prioritas:** P0
- **Prasyarat:** product unit QA tanpa warranty.
- **Langkah:** masukkan unit, tanggal mulai, tanggal berakhir setelah/sama dengan tanggal mulai, dan catatan opsional; simpan; buka detail.
- **Hasil yang diharapkan:** warranty terbuat; kode dibuat server dan tidak kosong; tanggal serta unit/customer/product benar.

#### WAR-02 — Validasi tanggal dan unit

- **Prioritas:** P0
- **Prasyarat:** login.
- **Langkah:** coba tanggal berakhir sebelum tanggal mulai, unit tidak ditemukan, dan unit yang sudah memiliki warranty.
- **Hasil yang diharapkan:** setiap input invalid ditolak; tidak ada warranty parsial/duplikat; pesan menjelaskan koreksi yang diperlukan.

#### WAR-03 — Status aktif, akan berakhir, dan berakhir

- **Prioritas:** P0
- **Prasyarat:** buat tiga warranty dengan tanggal relatif terhadap tanggal eksekusi.
- **Langkah:** buka daftar dan detail masing-masing warranty; periksa status dan filter status.
- **Hasil yang diharapkan:** status aktif jika tanggal hari ini masih dalam periode; akan berakhir pada rentang akhir masa garansi sampai 30 hari (atau konfigurasi `WARRANTY_EXPIRING_DAYS`); berakhir setelah tanggal akhir lewat.

#### WAR-04 — Uji batas hari warranty

- **Prioritas:** P0
- **Prasyarat:** dapat membuat data tanggal uji tanpa mengubah jam sistem.
- **Langkah:** periksa warranty berakhir 31, 30, dan 29 hari dari hari ini, serta berakhir hari ini dan kemarin. Catat timezone server.
- **Hasil yang diharapkan:** klasifikasi mengikuti ambang konfigurasi secara konsisten; batas 30 hari tidak bergeser karena tampilan timezone.

#### WAR-05 — Pencarian/filter warranty

- **Prioritas:** P1
- **Prasyarat:** warranty QA aktif, expiring, dan expired tersedia.
- **Langkah:** cari kode warranty, nama customer, nama produk, dan serial number; pilih setiap filter status; coba kata kunci yang tidak cocok.
- **Hasil yang diharapkan:** hasil hanya berisi data yang sesuai; filter dapat dikombinasikan sesuai UI; empty state tampil untuk hasil kosong.

### 7.4 Claim, riwayat, dan bukti PDF

#### CLAIM-01 — Buat claim untuk warranty aktif

- **Prioritas:** P0
- **Prasyarat:** warranty aktif dan unit/customer QA tersedia.
- **Langkah:** buat claim dari warranty; isi tanggal dalam periode garansi dan deskripsi kerusakan; simpan; buka detail dan daftar.
- **Hasil yang diharapkan:** claim mendapat kode unik, terhubung ke warranty/unit/customer yang benar, status awal `received`, dan deskripsi tersimpan.

#### CLAIM-02 — Tolak claim tanpa warranty valid

- **Prioritas:** P0
- **Prasyarat:** tersedia unit tanpa warranty dan warranty expired.
- **Langkah:** coba membuat claim dengan warranty yang tidak ada serta warranty expired; periksa daftar claim setelah setiap percobaan.
- **Hasil yang diharapkan:** kedua request ditolak oleh backend; tidak ada claim yang tersimpan atau terhitung pada dashboard.

#### CLAIM-03 — Pencarian dan filter claim

- **Prioritas:** P1
- **Prasyarat:** terdapat claim dengan status berbeda.
- **Langkah:** cari kode claim, customer, produk/serial; pilih filter status; cari data yang tidak ada.
- **Hasil yang diharapkan:** data dan status pada hasil cocok; hasil kosong ditampilkan dengan benar; filter tidak mengubah status claim.

#### CLAIM-04 — Riwayat dan perpindahan status normal

- **Prioritas:** P0
- **Prasyarat:** claim berstatus `received`.
- **Langkah:**
  1. Ubah ke `forwarded_to_vendor` dengan catatan serta data pengiriman yang valid.
  2. Ubah ke `processing_by_vendor` dengan catatan.
  3. Ubah ke `completed` dengan informasi penyelesaian.
  4. Buka timeline/detail setelah setiap transisi dan setelah refresh.
- **Hasil yang diharapkan:** hanya transisi yang diizinkan tersimpan; tiap perubahan memiliki waktu/admin/catatan; urutan dan status terbaru konsisten.

#### CLAIM-05 — Cabang claim ditolak dan status final terkunci

- **Prioritas:** P0
- **Prasyarat:** claim yang belum final; ikuti aturan transisi yang ditampilkan aplikasi.
- **Langkah:** proses claim QA sampai status `rejected`; setelah final, coba ubah lagi ke status lain dan coba edit status melalui request langsung.
- **Hasil yang diharapkan:** penolakan masuk ke riwayat dengan catatan; status final tidak berubah melalui UI maupun request yang tidak diizinkan.

#### CLAIM-06 — Field wajib saat diteruskan ke vendor

- **Prioritas:** P0
- **Prasyarat:** claim belum diteruskan.
- **Langkah:** coba transisi tanpa tanggal pengiriman; ulangi tanpa jasa ekspedisi; ulangi tanpa nomor resi; lalu isi seluruh field dan kirim.
- **Hasil yang diharapkan:** setiap pengiriman yang datanya tidak lengkap ditolak; setelah lengkap transisi tersimpan dengan data vendor/pengiriman yang benar.

#### CLAIM-07 — Field wajib saat claim selesai

- **Prioritas:** P1
- **Prasyarat:** claim sedang diproses vendor.
- **Langkah:** coba set status selesai tanpa data penyelesaian/tanggal yang diwajibkan; lengkapi data dan simpan.
- **Hasil yang diharapkan:** penyelesaian tidak diterima sebelum field wajib lengkap; setelah valid data muncul pada detail dan riwayat.

#### CLAIM-08 — Bukti penerimaan customer

- **Prioritas:** P1
- **Prasyarat:** claim tersedia dan barang fisik telah benar-benar diterima untuk skenario uji.
- **Langkah:** unduh PDF sebelum mencatat penerimaan; catat tanggal dan kondisi barang; unduh kembali; periksa nomor claim, tanggal, customer, produk, serial, dan catatan.
- **Hasil yang diharapkan:** unduhan awal ditolak; PDF valid tersedia setelah pencatatan dan memuat field yang diperlukan; dokumen tidak menyatakan claim otomatis disetujui/selesai.

#### CLAIM-09 — Foto evidence: tipe dan batas ukuran

- **Prioritas:** P1
- **Prasyarat:** claim QA; siapkan JPG/PNG dummy tepat 5 MB, lebih dari 5 MB, serta file non-image dengan ekstensi yang menyesatkan.
- **Langkah:** upload JPG valid, PNG valid, file tepat batas, file di atas batas, dan file non-image; verifikasi foto yang diterima pada claim yang benar.
- **Hasil yang diharapkan:** JPG/PNG yang memenuhi batas maksimal diterima; ukuran berlebih dan tipe bukan gambar ditolak; file tidak tertaut ke claim yang salah.

#### CLAIM-10 — PDF pengiriman vendor

- **Prioritas:** P1
- **Prasyarat:** claim sudah diteruskan; vendor, tanggal, ekspedisi, resi, dan foto evidence valid tersedia; GD aktif.
- **Langkah:** unduh bukti pengiriman; periksa salinan Vendor dan Arsip Toko; periksa tanggal, vendor tujuan, jasa/resi, identitas claim/unit, dan foto; pastikan salinan berada pada halaman terpisah.
- **Hasil yang diharapkan:** PDF terbuka dan siap dicetak; kedua salinan memuat informasi sesuai; foto tidak terpotong atau menutupi informasi.

#### CLAIM-11 — Penanganan GD atau foto yang hilang

- **Prioritas:** P1
- **Prasyarat:** uji pada server QA yang disiapkan terpisah; jangan menonaktifkan GD di produksi.
- **Langkah:** uji unduhan PDF saat GD tidak tersedia, lalu uji ketika evidence photo belum diunggah.
- **Hasil yang diharapkan:** aplikasi menyampaikan prasyarat/kegagalan secara jelas; tidak mengirim dokumen yang tampak sukses tetapi kehilangan foto wajib.

#### CLAIM-12 — Claim selesai mempengaruhi warranty dan klaim berikutnya

- **Prioritas:** P0
- **Prasyarat:** warranty aktif dengan claim QA yang bisa diselesaikan.
- **Langkah:** selesaikan claim; periksa warranty; coba buat claim baru dari warranty/unit yang sama.
- **Hasil yang diharapkan:** aturan bisnis setelah penyelesaian ditegakkan konsisten oleh backend; tidak ada claim berulang yang melanggar aturan yang berlaku.

### 7.5 Paid service

#### SERV-01 — Servis unit terdaftar tanpa warranty aktif

- **Prioritas:** P0
- **Prasyarat:** unit QA terdaftar yang tidak mempunyai warranty aktif.
- **Langkah:** pilih unit eligible; masukkan keluhan; simpan permintaan; buka detail/daftar.
- **Hasil yang diharapkan:** permintaan tersimpan dan terhubung ke unit yang benar; tidak ada perubahan pada warranty/claim.

#### SERV-02 — Tolak servis berbayar untuk warranty aktif

- **Prioritas:** P0
- **Prasyarat:** unit dengan warranty aktif.
- **Langkah:** cari/pilih unit tersebut pada flow servis dan coba membuat permintaan; bila UI menyembunyikan unit, uji endpoint dengan ID unit melalui test environment QA.
- **Hasil yang diharapkan:** backend menolak permintaan; aplikasi mengarahkan admin ke flow claim; warranty tetap utuh.

#### SERV-03 — Permintaan standalone tanpa unit terdaftar

- **Prioritas:** P0
- **Prasyarat:** login; perangkat belum terdaftar.
- **Langkah:** pilih flow perangkat mandiri; isi nama dan telepon customer, nama perangkat, keluhan, serial opsional, estimasi/vendor/catatan opsional; simpan.
- **Hasil yang diharapkan:** request menyimpan detail customer/perangkat langsung pada permintaan; aplikasi tidak membuat customer/product/unit/warranty palsu.

#### SERV-04 — Validasi permintaan standalone

- **Prioritas:** P1
- **Prasyarat:** form standalone terbuka.
- **Langkah:** kosongkan nama customer, nomor telepon, nama perangkat, lalu keluhan secara bergantian; simpan setiap kali.
- **Hasil yang diharapkan:** field wajib ditolak dengan penjelasan; record invalid tidak tercipta; serial number tetap opsional bila aturan mengizinkan.

#### SERV-05 — Estimasi biaya dan status servis

- **Prioritas:** P1
- **Prasyarat:** paid-service request QA berstatus awal.
- **Langkah:** isi/perbarui estimasi dan mitra servis; ubah status secara bertahap ke `quoted`, `approved`, `in_progress`, `completed`; uji `cancelled` pada request terpisah.
- **Hasil yang diharapkan:** status dan detail tersimpan setelah refresh; nilai estimasi konsisten; request servis tetap terpisah dari status/riwayat warranty dan claim.

#### SERV-06 — Daftar unit eligible dan laporan servis

- **Prioritas:** P1
- **Prasyarat:** tersedia unit dengan warranty aktif dan unit tanpa warranty aktif.
- **Langkah:** buka daftar eligible units; bandingkan daftar dengan data setup; buka laporan servis dan filter periode/status.
- **Hasil yang diharapkan:** unit dengan warranty aktif tidak ditawarkan sebagai servis berbayar; filter laporan menampilkan request yang tepat.

### 7.6 Dashboard, laporan, dan UI umum

#### RPT-01 — Ringkasan dashboard

- **Prioritas:** P1
- **Prasyarat:** dataset QA berisi warranty dan claim dengan status yang diketahui.
- **Langkah:** buka dashboard; hitung jumlah data QA secara manual; refresh halaman.
- **Hasil yang diharapkan:** kartu/ringkasan sesuai agregasi backend dan tidak berlipat setelah refresh; daftar claim diproses sesuai status aktif.

#### RPT-02 — Filter periode, status, dan kata kunci

- **Prioritas:** P1
- **Prasyarat:** beberapa warranty, claim, dan paid service pada tanggal/status berbeda.
- **Langkah:** buka tiap tab laporan; pilih rentang tanggal; filter status; cari nama produk/customer/serial yang tersedia; ulangi dengan kombinasi yang tidak menghasilkan data.
- **Hasil yang diharapkan:** data hasil sesuai seluruh filter yang aktif; empty state ditampilkan bila kosong; tiap tab melaporkan jenis data yang benar.

#### RPT-03 — Validasi rentang tanggal laporan

- **Prioritas:** P1
- **Prasyarat:** halaman laporan terbuka.
- **Langkah:** masukkan tanggal awal setelah tanggal akhir; kosongkan salah satu batas jika tidak diizinkan; ulangi dengan rentang valid.
- **Hasil yang diharapkan:** rentang invalid ditolak atau dijelaskan; rentang valid diterapkan dengan konsisten pada daftar dan angka.

#### UI-01 — Loading, empty, success, dan error state

- **Prioritas:** P1
- **Prasyarat:** dapat menggunakan daftar kosong dan koneksi test/staging yang dapat dipulihkan.
- **Langkah:** periksa halaman baru dibuka, daftar kosong, pencarian tanpa hasil, operasi sukses, validasi form, dan kegagalan API yang disiapkan secara aman.
- **Hasil yang diharapkan:** ada indikator loading saat memuat; empty state berbeda dari error; sukses/error ditampilkan eksplisit; tombol tidak menggandakan record karena klik berulang.

#### UI-02 — Layout desktop dan mobile

- **Prioritas:** P2
- **Prasyarat:** login pada browser target.
- **Langkah:** buka Dashboard, data master, warranty, claim, servis, dan laporan pada viewport desktop serta lebar sekitar 390 px; coba scroll dan gunakan form.
- **Hasil yang diharapkan:** informasi dan tombol utama dapat diakses; tidak ada overlap/overflow yang mencegah penyelesaian tugas; tabel/form tetap dapat digunakan.

#### UI-03 — Navigasi dan konsistensi setelah refresh

- **Prioritas:** P1
- **Prasyarat:** terdapat record QA yang baru disimpan.
- **Langkah:** buka detail dari daftar, navigasi kembali, refresh halaman, lalu cari record yang sama.
- **Hasil yang diharapkan:** navigasi tidak menampilkan data stale yang salah; perubahan tersimpan di backend tetap terlihat setelah refresh.

### 7.7 Bantuan transkripsi dan rangkuman

#### AI-01 — Transkripsi bahasa Indonesia

- **Prioritas:** P2
- **Prasyarat:** browser mengizinkan mikrofon; FFmpeg, Whisper CLI, dan model bahasa Indonesia aktif pada server QA.
- **Langkah:** rekam kalimat uji non-sensitif berbahasa Indonesia; hentikan rekaman; tinjau teks; edit salah satu kata sebelum menggunakan hasil.
- **Hasil yang diharapkan:** transkrip dikembalikan ke form untuk ditinjau; admin dapat mengoreksi; teks hanya masuk ke deskripsi setelah dipilih/dikonfirmasi.

#### AI-02 — Izin mikrofon dan transkripsi gagal

- **Prioritas:** P2
- **Prasyarat:** browser dan halaman claim tersedia.
- **Langkah:** tolak izin mikrofon; ulangi dengan layanan Whisper/model tidak dikonfigurasi pada server QA; coba format audio tidak valid bila tersedia.
- **Hasil yang diharapkan:** kegagalan diterangkan; tidak ada transkrip palsu; form klaim tetap dapat diisi manual dan proses claim tidak terblokir.

#### AI-03 — Validasi endpoint transkripsi

- **Prioritas:** P1
- **Prasyarat:** REST client dan token QA; gunakan hanya pada lingkungan test.
- **Langkah:** coba tanpa token, upload bukan audio, audio di atas 20 MB, format yang didukung, dan lebih dari tiga request dalam satu menit.
- **Hasil yang diharapkan:** endpoint memerlukan autentikasi; input/ukuran invalid ditolak; request dibatasi sesuai rate limit; error tidak membocorkan path server atau secret.

#### AI-04 — Rangkuman Gemini dan fallback manual

- **Prioritas:** P2
- **Prasyarat:** claim form; konfigurasi Gemini aktif untuk jalur sukses dan nonaktif/tidak tersedia untuk jalur fallback.
- **Langkah:** minta rangkuman dari transkrip uji; edit hasil; ulangi ketika Gemini tidak tersedia atau transkrip kosong.
- **Hasil yang diharapkan:** hasil dapat ditinjau dan diedit; kegagalan/field kosong disampaikan; fallback tidak mencegah klaim manual; AI tidak mengubah status atau menyetujui klaim otomatis.

## 8. Alur end-to-end utama

Jalankan setelah kasus data, warranty, dan claim terpisah lulus. Catat kode setiap record QA untuk verifikasi.

1. Login sebagai Admin QA.
2. Tambahkan customer dan vendor QA.
3. Tambahkan product yang terhubung ke vendor.
4. Tambahkan unit dengan serial unik dan relasi customer/product yang benar.
5. Registrasikan warranty aktif; verifikasi kode, tanggal, dan status.
6. Buat claim dari warranty tersebut; periksa status awal, kode, dan detail unit.
7. Catat penerimaan barang dan unduh bukti penerimaan PDF.
8. Lengkapi tanggal pengiriman, jasa ekspedisi, resi, dan foto; teruskan ke vendor.
9. Unduh bukti pengiriman; periksa kedua salinan dan foto.
10. Ubah claim ke diproses vendor, lalu selesai atau jalankan cabang rejected pada claim terpisah.
11. Verifikasi timeline, dashboard, dan laporan.
12. Buat permintaan servis untuk unit lain tanpa warranty aktif; uji juga perangkat standalone.
13. Pastikan unit dengan warranty aktif ditolak untuk servis berbayar.
14. Logout; verifikasi halaman/API terlindungi tidak lagi dapat diakses.

**Kriteria lulus alur:** tiap entitas terhubung ke record yang benar; tidak ada data duplikat; perubahan status memiliki log; PDF valid; servis terpisah dari warranty/claim; logout mencabut akses.

## 9. Peta test otomatis yang tersedia

Jalankan semua backend feature/unit tests dengan `php artisan test` dari direktori `backend`.

| Area | File test |
| --- | --- |
| Autentikasi dan token | [AuthTest.php](../backend/tests/Feature/AuthTest.php) |
| Customer | [CustomerApiTest.php](../backend/tests/Feature/CustomerApiTest.php) |
| Vendor | [VendorApiTest.php](../backend/tests/Feature/VendorApiTest.php) |
| Product | [ProductApiTest.php](../backend/tests/Feature/ProductApiTest.php) |
| Product unit | [ProductUnitApiTest.php](../backend/tests/Feature/ProductUnitApiTest.php) |
| Warranty | [WarrantyApiTest.php](../backend/tests/Feature/WarrantyApiTest.php) |
| Relasi warranty dan claim | [WarrantyRelationshipTest.php](../backend/tests/Feature/WarrantyRelationshipTest.php) |
| Claim, transisi, PDF, foto, rangkuman | [WarrantyClaimApiTest.php](../backend/tests/Feature/WarrantyClaimApiTest.php) |
| Alur inti API | [CoreWorkflowIntegrationTest.php](../backend/tests/Feature/CoreWorkflowIntegrationTest.php) |
| Paid service | [PaidServiceRequestApiTest.php](../backend/tests/Feature/PaidServiceRequestApiTest.php) |
| Dashboard dan laporan | [DashboardReportApiTest.php](../backend/tests/Feature/DashboardReportApiTest.php) |
| Transkripsi audio | [AudioTranscriptionApiTest.php](../backend/tests/Feature/AudioTranscriptionApiTest.php) |
| Activity log | [ActivityLogApiTest.php](../backend/tests/Feature/ActivityLogApiTest.php) |

Automated API test tidak membuktikan layout, aksesibilitas, perilaku browser, dan alur UI. Kasus manual pada dokumen ini tetap perlu dijalankan untuk regression UI.

## 10. Kriteria penerimaan QA dan rilis

Rilis/demo dapat dipertimbangkan setelah:

- Semua kasus P0 pada build yang diuji berstatus Pass.
- Tidak ada defect terbuka P0/P1 yang menghalangi workflow utama.
- Backend automated tests, frontend lint, dan frontend production build lulus.
- Alur end-to-end utama lulus dengan bukti kode claim/warranty dan PDF.
- Hak akses, larangan claim di luar garansi, dan larangan servis pada warranty aktif sudah diverifikasi.
- Kegagalan konfigurasi fitur AI tidak memblokir pengisian manual.
- Semua kasus Blocked/Not Run dicatat dengan alasan dan risiko yang disetujui.
- Bukti test telah disamarkan dan tidak mengandung credential/token/API key/data pribadi.

## 11. Format pencatatan hasil

Satu baris per test case dan per build. Buat baris baru untuk regression setelah perbaikan defect.

| Tanggal/waktu | Build/commit | Tester | Browser/OS | ID kasus | Hasil | Defect/bukti |
| --- | --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |  |

### Template laporan defect

- **Judul:** `[ID kasus] Ringkasan masalah`
- **Prioritas:** P0 / P1 / P2
- **Build/commit:**
- **Lingkungan:** URL test/staging, browser dan versi, OS
- **Prasyarat dan data uji:** gunakan ID/nama fiktif, bukan data pelanggan nyata
- **Langkah reproduksi:** langkah minimal, bernomor, dan dapat diulang
- **Hasil aktual:**
- **Hasil yang diharapkan:**
- **Frekuensi:** selalu / kadang-kadang / satu kali
- **Bukti:** screenshot/video/log yang sudah disamarkan
- **Catatan cleanup:** data QA yang dibuat dan perlu ditangani

Jangan melampirkan password, token, API key, file `.env`, audio sensitif, atau data pribadi pelanggan/vendor.
