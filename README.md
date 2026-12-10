# GaransiTech

Aplikasi web untuk membantu admin toko mencatat garansi produk, menangani klaim, dan mengelola servis berbayar.

GaransiTech mencatat unit dan layanan yang perlu dilacak. Aplikasi ini **bukan aplikasi kasir** dan tidak digunakan untuk merekam seluruh transaksi penjualan. Pelanggan dan vendor tidak memiliki akun aplikasi.

## Dokumentasi

- [Panduan pengguna akhir](docs/PANDUAN_PENGGUNA.md) — alur kerja admin di aplikasi.
- [Referensi API](docs/API.md) — endpoint, autentikasi, payload, dan respons.
- [Product Requirements Document](PRD.md) — ruang lingkup dan aturan bisnis.
- [Rencana implementasi](IMPLEMENTATION_PLAN.md) — status serta tahapan teknis proyek.

## Fitur utama

- Autentikasi admin dan REST API dengan token Laravel Sanctum.
- CRUD pelanggan, vendor, produk, dan unit produk.
- Registrasi garansi per unit, kode garansi otomatis, dan pemantauan masa berlaku.
- Manajemen klaim, riwayat status, bukti penerimaan PDF, serta bukti pengiriman PDF.
- Permintaan servis berbayar untuk unit tanpa garansi aktif, termasuk perangkat yang belum terdaftar.
- Dashboard, pencarian, laporan, dan audit aktivitas.

## Arsitektur dan teknologi

| Komponen | Teknologi |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript |
| Backend | Laravel 12, PHP 8.2+, Laravel Sanctum |
| Database development | SQLite |
| Database deployment | MySQL/MariaDB dapat digunakan setelah konfigurasi database disiapkan |
| API | REST, prefix `/api` |

Struktur repository:

```text
backend/       Laravel API, migrations, seeders, dan tests
frontend/      Next.js admin application
docs/          Referensi API dan panduan pengguna
PRD.md         Kebutuhan produk dan aturan bisnis
IMPLEMENTATION_PLAN.md
               Tahapan implementasi dan status pekerjaan
```

## Persyaratan

- PHP 8.2 atau lebih baru, Composer, dan ekstensi PHP yang dibutuhkan Laravel.
- Node.js dan npm.
- Untuk membuat PDF pengiriman berisi foto: ekstensi PHP GD aktif.

## Menjalankan lokal di Windows

Jalankan backend dan frontend pada **dua terminal PowerShell terpisah** dari root repository.

### Backend

```powershell
Set-Location backend
composer install
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
if (-not (Test-Path database\database.sqlite)) { New-Item -ItemType File database\database.sqlite | Out-Null }
if (-not (Select-String -Path .env -Pattern '^APP_KEY=.+')) { php artisan key:generate }
php artisan migrate
php artisan serve
```

Backend tersedia di `http://127.0.0.1:8000`. Konfigurasi development bawaan menggunakan SQLite.

### Frontend

```powershell
Set-Location frontend
npm install
Set-Content .env.local "NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api"
npm run dev
```

Buka `http://localhost:3000`. Akun awal dapat dibuat melalui halaman registrasi. CORS backend membaca daftar origin dari `FRONTEND_URL` di `backend\.env`; sesuaikan jika frontend dijalankan pada origin lain.


## Pengujian dan build

Jalankan backend tests:

```powershell
Set-Location backend
php artisan test
```

Jalankan frontend lint dan production build:

```powershell
Set-Location frontend
npm run lint
npm run build
```

## Keamanan, privasi, dan deployment

- Semua endpoint data memerlukan token Sanctum; registrasi saat ini publik. Batasi atau nonaktifkan registrasi sebelum deployment publik.
- Jangan commit `.env`, API keys, token, atau kredensial.
- Gunakan HTTPS dan kredensial database yang aman pada deployment. Atur `APP_ENV`, `APP_DEBUG`, `APP_URL`, database, dan `FRONTEND_URL` sesuai lingkungan.
- PDF pengiriman membutuhkan ekstensi PHP GD. Pastikan direktori penyimpanan privat dapat ditulis oleh proses PHP.
- Sebelum publikasi, tentukan kebijakan akun admin, backup database, dan mekanisme pemulihan data.

## Lisensi

Lisensi repository belum ditetapkan. Tentukan lisensi sebelum mendistribusikan proyek secara publik.