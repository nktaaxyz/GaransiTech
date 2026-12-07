# Referensi REST API GaransiTech

Dokumen ini merujuk pada route Laravel dan perilaku controller yang berjalan. API tidak memasang Swagger UI atau chatbot. Semua URL di bawah relatif terhadap `/api`.

## Dasar penggunaan

- URL lokal bawaan: `http://127.0.0.1:8000/api`. URL production mengikuti alamat backend yang dikonfigurasi.
- Kirim `Accept: application/json`. Request JSON juga perlu `Content-Type: application/json`.
- Semua route, kecuali `POST /auth/register` dan `POST /auth/login`, memerlukan token Sanctum:

  ```http
  Authorization: Bearer <token>
  ```

- Tanggal menerima format yang dapat dibaca Laravel; gunakan `YYYY-MM-DD` untuk menghindari ambiguitas. Query tanggal memakai tanggal kalender.
- Daftar yang dipaginasi memakai query `page` (mulai dari 1). Bentuknya mengikuti paginator Laravel, umumnya berisi `data`, `current_page`, `last_page`, `per_page`, `total`, serta URL navigasi. Filter yang digunakan dipertahankan pada URL pagination.
- Respons sukses berupa JSON kecuali route unduhan PDF. Pembuatan resource umumnya mengembalikan `201`; pembacaan, pembaruan, dan penghapusan berhasil mengembalikan `200`.

Contoh login dan penggunaan token di Windows PowerShell:

```powershell
$baseUrl = "http://127.0.0.1:8000/api"
$loginBody = @{ email = "admin@example.com"; password = "password-anda" } | ConvertTo-Json
$login = Invoke-RestMethod -Method Post -Uri "$baseUrl/auth/login" `
  -Headers @{ Accept = "application/json" } `
  -ContentType "application/json" -Body $loginBody
$token = $login.token
$headers = @{ Authorization = "Bearer $token"; Accept = "application/json" }
Invoke-RestMethod -Method Get -Uri "$baseUrl/user" -Headers $headers
```

Contoh membuat request JSON dengan PowerShell:

```powershell
$body = @{ name = "Budi"; phone = "08123456789"; address = "Bandung" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "$baseUrl/customers" -Headers $headers `
  -ContentType "application/json" -Body $body
```

## Route autentikasi

| Method | Endpoint | Auth | Perilaku |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Tidak | Membuat pengguna, mencatat login, dan mengembalikan token (`201`). |
| `POST` | `/auth/login` | Tidak | Memeriksa email/password dan mengembalikan token. Dibatasi 5 percobaan per menit per pasangan email dan alamat IP. |
| `GET` | `/user` | Ya | Mengembalikan profil pengguna saat ini. |
| `POST` | `/auth/logout` | Ya | Menghapus token aktif dan mengembalikan pesan sukses. |

Registrasi memerlukan `name` (string, maks. 255), `email` (email valid dan unik), `password` (minimal 8 karakter), serta `password_confirmation` yang cocok. Email dinormalisasi menjadi huruf kecil. Registrasi saat ini terbuka untuk publik; atur akses deployment jika pembuatan akun publik tidak dikehendaki.

Login memerlukan `email` dan `password`. Kredensial salah menghasilkan `422` dengan error pada `email` (pesan: `Email atau password salah.`), bukan `401`. Token pada respons registrasi/login berupa string `token`; profil tersedia di `user`.

## Data master

Setiap resource di tabel menyediakan `GET` daftar, `POST` buat, `GET /{id}` detail, `PUT` atau `PATCH /{id}` ubah, dan `DELETE /{id}` hapus. Perlu diperhatikan: walaupun method `PATCH` tersedia, validator update resource master dan garansi mewajibkan field wajib seperti pada pembuatan; bukan semua update dapat dilakukan secara parsial. Field nullable boleh dihilangkan.

| Resource | Field request create/update | Pencarian `search` |
| --- | --- | --- |
| `/customers` | `name` wajib (string, maks. 255); `phone` wajib (string, maks. 50); `address` opsional/null (string). | Nama atau telepon. |
| `/vendors` | `name` wajib (string, maks. 255); `contact_person` opsional/null (maks. 255); `phone` opsional/null (maks. 50); `email` opsional/null (email valid, maks. 255, unik). | Nama, contact person, atau email. |
| `/products` | `name` wajib (string, maks. 255); `vendor_id` wajib (ID vendor yang ada); `category` opsional/null (string, maks. 255). | Nama atau kategori. |
| `/product-units` | `product_id` dan `customer_id` wajib (ID yang ada); `serial_number` wajib (string, maks. 255, unik); `purchase_date` opsional/null (tanggal). | Nomor seri, nama pelanggan, atau nama produk. |

Daftar resource tersebut memakai 15 item per halaman. Respons detail menyertakan relasi terkait (misalnya vendor pada produk dan produk/pelanggan pada unit). Penghapusan ditolak dengan `422` jika data masih memiliki relasi: pelanggan memiliki unit/klaim, vendor memiliki produk, produk memiliki unit, atau unit memiliki garansi/riwayat servis berbayar.

Contoh pencarian dan pagination:

```powershell
Invoke-RestMethod -Method Get -Uri "$baseUrl/product-units?search=SN-001&page=2" -Headers $headers
```

## Garansi

| Method | Endpoint | Perilaku |
| --- | --- | --- |
| `GET` | `/warranties` | Daftar dengan `search`, `status`, `page`. |
| `POST` | `/warranties` | Membuat garansi; kode dibuat server. |
| `GET` | `/warranties/{id}` | Detail, termasuk unit dan klaim. |
| `PUT`, `PATCH` | `/warranties/{id}` | Memperbarui; field wajib tetap harus dikirim. |
| `DELETE` | `/warranties/{id}` | Menghapus jika belum mempunyai klaim. |

Payload create/update: `product_unit_id` wajib dan harus unik (satu unit hanya memiliki satu garansi), `start_date` dan `end_date` wajib serta `end_date` harus sama atau setelah `start_date`; `notes` opsional/null. `warranty_code` dibuat oleh server.

`status` adalah hasil kalkulasi server, bukan field yang dapat ditulis: `active` jika tanggal berakhir lebih dari ambang hari ke depan; `expiring` jika tanggal berakhir antara hari ini dan ambang (inklusif); `expired` jika sudah lewat atau garansi mempunyai klaim `completed`. Ambang dikonfigurasi dengan `WARRANTY_EXPIRING_DAYS` (bawaan 30). Nilai filter status yang diterima: `active`, `expiring`, `expired`. Pencarian mencocokkan kode garansi, nomor seri, nama pelanggan, atau nama produk.

Contoh payload:

```json
{
  "product_unit_id": 12,
  "start_date": "2026-01-15",
  "end_date": "2027-01-15",
  "notes": "Garansi toko"
}
```

## Klaim garansi

| Method | Endpoint | Perilaku |
| --- | --- | --- |
| `GET` | `/claims` | Daftar; mendukung `search`, `status`, `page` (15 per halaman). |
| `POST` | `/claims` | Membuat klaim dengan status awal `received` dan log status awal. |
| `GET` | `/claims/{id}` | Detail klaim dan riwayat perubahan status. |
| `PUT`, `PATCH` | `/claims/{id}` | Mengubah `damage_description` dan/atau `claim_date`; setiap field opsional tetapi jika dikirim harus valid. |
| `PATCH` | `/claims/{id}/status` | Mengubah status sesuai transisi yang diizinkan dan menambah log. |

Pembuatan klaim memerlukan `warranty_id` (ID garansi yang ada), `claim_date` (tanggal), dan `damage_description` (string). `client_statement` opsional/null (maks. 10.000 karakter). `note` opsional dan digunakan sebagai catatan log status awal, bukan field klaim terpisah. Klaim ditolak jika tanggal tidak berada dalam periode garansi atau garansi sudah mempunyai klaim selesai. Kode klaim, unit/pelanggan/produk/vendor terkait, dan status awal ditentukan server.

Pencarian daftar klaim mencocokkan kode klaim, nomor seri, nama pelanggan, atau nama produk. Nilai status klaim yang digunakan aplikasi: `received`, `forwarded_to_vendor`, `processing_by_vendor`, `completed`, `rejected`.

Transisi status yang valid:

```text
received ──→ forwarded_to_vendor ──→ processing_by_vendor ──→ completed
   │                 │                          │
   └──→ rejected     └──→ rejected              └──→ rejected
```

Status `completed` dan `rejected` final. Setiap request status memerlukan `status` dan `note`. Tambahan field wajib menurut status:

- `forwarded_to_vendor`: `forwarded_date`, `shipping_carrier`, `vendor_reference_number`.
- `completed`: `resolution_date`, `resolution_note`.
- `processing_by_vendor` atau `rejected`: tidak ada field status tambahan.

Request berikut mencatat pengiriman ke vendor:

```powershell
$body = @{
  status = "forwarded_to_vendor"
  note = "Unit dikirim untuk pemeriksaan vendor."
  forwarded_date = "2026-02-01"
  shipping_carrier = "JNE"
  vendor_reference_number = "RESI123456"
} | ConvertTo-Json
Invoke-RestMethod -Method Patch -Uri "$baseUrl/claims/12/status" -Headers $headers `
  -ContentType "application/json" -Body $body
```

## Penerimaan, foto bukti, dan PDF klaim

| Method | Endpoint | Request/prasyarat dan hasil |
| --- | --- | --- |
| `PATCH` | `/claims/{id}/receipt` | `received_at` (tanggal) dan `received_condition` (string, maks. 10.000) wajib; `receipt_note` opsional/null (maks. 10.000). Mengembalikan klaim yang diperbarui. |
| `GET` | `/claims/{id}/receipt` | Mengunduh PDF bukti penerimaan bila `received_at` sudah dicatat; jika belum, `404`. |
| `POST` | `/claims/{id}/evidence-photo` | Multipart field `photo`: gambar JPEG/JPG atau PNG, maks. 5 MB. Mengganti foto bukti klaim sebelumnya. |
| `GET` | `/claims/{id}/vendor-dispatch` | Mengunduh PDF pengiriman vendor setelah data dan foto tersedia. |

Kedua endpoint PDF mengembalikan lampiran `application/pdf`, bukan JSON. PDF penerimaan memerlukan data penerimaan. PDF pengiriman memerlukan `forwarded_date` dan `vendor_reference_number`, foto bukti yang masih tersedia, serta ekstensi PHP GD aktif; foto belum ada menghasilkan `422`, GD tidak aktif menghasilkan `503`, dan data pengiriman belum dicatat menghasilkan `404`. PDF merupakan dokumen administrasi, bukan bukti independen bahwa ekspedisi/vendor telah menerima barang.

Contoh merekam penerimaan:

```powershell
$body = @{ received_at = "2026-02-01"; received_condition = "Layar retak; unit menyala."; receipt_note = "Adaptor disertakan." } | ConvertTo-Json
Invoke-RestMethod -Method Patch -Uri "$baseUrl/claims/12/receipt" -Headers $headers `
  -ContentType "application/json" -Body $body
```

Unggah foto dan simpan PDF di Windows PowerShell:

```powershell
curl.exe -X POST "$baseUrl/claims/12/evidence-photo" `
  -H "Authorization: Bearer $token" -H "Accept: application/json" `
  -F "photo=@C:\GaransiTech\foto-kerusakan.jpg"
Invoke-WebRequest -Uri "$baseUrl/claims/12/receipt" `
  -Headers @{ Authorization = "Bearer $token"; Accept = "application/pdf, application/json" } `
  -OutFile ".\bukti-penerimaan.pdf"
```

## Transkripsi audio dan rangkuman Gemini

### Transkripsi lokal: `POST /claims/transcribe`

Wajib login. Kirim multipart field `audio`; format yang diterima FLAC, MP3, M4A, OGG, WAV, atau WebM dengan ukuran maksimal 20 MB. Batas laju route adalah 3 request per menit. Respons sukses:

```json
{ "text": "Perangkat mati setelah beberapa menit digunakan.", "language": "id" }
```

Pemrosesan menggunakan FFmpeg dan Whisper.cpp pada server. Konfigurasi backend:

- `LOCAL_WHISPER_MODEL`: path ke file model Whisper; wajib dan file tersebut harus tersedia.
- `LOCAL_WHISPER_BINARY`: executable Whisper, bawaan `whisper-cli`.
- `LOCAL_WHISPER_FFMPEG`: executable FFmpeg, bawaan `ffmpeg`.
- `LOCAL_WHISPER_TIMEOUT`: batas waktu proses dalam detik, bawaan `180`.

Audio dikonversi ke WAV mono 16 kHz, ditranskripsikan dalam bahasa Indonesia, dan file kerja sementara dihapus setelah proses. Implementasi ini tidak mengirim audio ke layanan cloud; file tetap diproses di server GaransiTech. `422` berarti upload tidak memenuhi validasi, `503` model belum tersedia/dikonfigurasi, `502` proses transkripsi gagal, dan `429` batas laju tercapai.

Contoh upload dari PowerShell:

```powershell
curl.exe -X POST "$baseUrl/claims/transcribe" `
  -H "Authorization: Bearer $token" -H "Accept: application/json" `
  -F "audio=@C:\GaransiTech\keluhan.webm"
```

### Rangkuman Gemini: `POST /claims/summarize`

Wajib login. Request JSON memerlukan `transcript` string, maksimal 10.000 karakter. Respons berisi `summary` string. Endpoint hanya menghasilkan dan mengembalikan rangkuman; tidak menyimpan rangkuman sebagai klaim.

```powershell
$body = @{ transcript = "Pelanggan mengatakan perangkat sering mati setelah dipakai beberapa menit." } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "$baseUrl/claims/summarize" -Headers $headers `
  -ContentType "application/json" -Body $body
```

Backend memerlukan `GEMINI_API_KEY`; `GEMINI_MODEL` opsional dengan bawaan `gemini-3.8-flash`. Server harus dapat mengakses Google Gemini API melalui HTTPS. Transkrip teks dikirim ke Google Gemini untuk dibuat menjadi poin ringkas berbahasa Indonesia; audio tidak dikirim oleh endpoint ini. Jangan kirim data pribadi yang tidak diperlukan, dan pertimbangkan kebijakan privasi/retensi Google sebelum menggunakan layanan eksternal. Instruksi model meminta hanya gejala/fakta yang disebutkan, tanpa dugaan atau diagnosis; admin tetap harus memeriksa hasilnya sebelum digunakan. `422` berarti transkrip tidak valid, `503` kunci API belum dikonfigurasi, dan `502` jika layanan gagal atau tidak mengembalikan rangkuman yang dapat digunakan.

## Servis berbayar

| Method | Endpoint | Perilaku |
| --- | --- | --- |
| `GET` | `/paid-service-requests` | Daftar terbaru, 15 per halaman; hanya filter `page` yang dipakai. |
| `GET` | `/paid-service-requests/eligible-units` | Daftar unit yang saat ini tidak berada dalam rentang tanggal garansi aktif; hasil array, tidak dipaginasi. |
| `POST` | `/paid-service-requests` | Membuat permintaan dengan status awal `requested`. |
| `PATCH` | `/paid-service-requests/{id}` | Memperbarui field yang dikirim dari field update yang diizinkan. |

Pembuatan permintaan memerlukan `issue_description` (maks. 10.000 karakter). Ada dua pilihan data perangkat:

1. Unit terdaftar: kirim `product_unit_id` (integer, ID yang ada). Nama dan telepon pelanggan, nama produk, serta nomor seri diambil dari unit. Unit yang berada dalam rentang garansi aktif ditolak (`422`) dan harus diproses melalui klaim garansi.
2. Perangkat tanpa unit terdaftar: kirim `customer_name` (maks. 255), `customer_phone` (maks. 50), dan `product_name` (maks. 255); ketiganya wajib. `serial_number` opsional (maks. 255).

Untuk kedua pilihan, `vendor_id` opsional/null (ID vendor yang ada), `quoted_amount` opsional/null (angka ≥ 0), dan `notes` opsional/null (maks. 10.000). Nilai status awal dibuat server. Pemeriksaan garansi aktif menggunakan tanggal mulai/akhir garansi saat ini.

Update dapat mengirim `vendor_id`, `issue_description`, `quoted_amount`, `notes`, dan/atau `status`. Field bersifat parsial; `issue_description` wajib jika disertakan. Status yang diterima: `requested`, `quoted`, `approved`, `in_progress`, `completed`, `cancelled`. Endpoint menerima status mana pun dari daftar ini secara langsung; tidak menerapkan urutan transisi.

Contoh permintaan standalone:

```powershell
$body = @{
  customer_name = "Siti"
  customer_phone = "081234567890"
  product_name = "Router"
  serial_number = "RTR-001"
  issue_description = "Port ethernet tidak terdeteksi."
} | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "$baseUrl/paid-service-requests" -Headers $headers `
  -ContentType "application/json" -Body $body
```

Tidak ada route detail tunggal atau hapus untuk permintaan servis berbayar dalam API saat ini.

## Dashboard, laporan, dan audit

| Method | Endpoint | Query dan perilaku |
| --- | --- | --- |
| `GET` | `/dashboard/summary` | Ringkasan pengguna, total/status garansi dan klaim, serta maksimal 5 klaim terbaru. Tidak dipaginasi. |
| `GET` | `/reports/warranties` | `from`, `to`, `status`, `search`, `page`; tanggal difilter pada `start_date`. |
| `GET` | `/reports/claims` | `from`, `to`, `status`, `search`, `page`; tanggal difilter pada `claim_date`. |
| `GET` | `/reports/paid-services` | `from`, `to`, `status`, `search`, `page`; tanggal difilter pada `created_at`. |
| `GET` | `/activity-logs` | `action`, `from`, `to`, `page`; 30 log per halaman. Tidak mendukung `search`. |

Ketiga laporan memakai 15 item per halaman. Pada laporan, `from`/`to` bersifat opsional dan tanggal `to` harus sama atau setelah `from`; `search` maksimal 255 karakter. Status garansi: `active`, `expiring`, `expired`; status klaim: `received`, `forwarded_to_vendor`, `processing_by_vendor`, `completed`, `rejected`; status servis: `requested`, `quoted`, `approved`, `in_progress`, `completed`, `cancelled`. Pencarian laporan garansi mengikuti kode/serial/nama pelanggan/nama produk; klaim mengikuti kode/serial/nama pelanggan/nama produk; servis mengikuti nama/telepon pelanggan, nama/serial produk, deskripsi masalah, vendor, dan relasi unit.

`action` activity log yang diterima: `created`, `updated`, `deleted`, `login`, `logout`. Rentang tanggal log memakai `created_at`. Contoh laporan:

```powershell
Invoke-RestMethod -Method Get `
  -Uri "$baseUrl/reports/claims?from=2026-01-01&to=2026-01-31&status=completed&search=CLM&page=1" `
  -Headers $headers
```

## Error umum

Request yang mengirim `Accept: application/json` menerima error JSON. Error validasi Laravel dan aturan bisnis yang melempar validation exception memakai HTTP `422`:

```json
{
  "message": "The given data was invalid.",
  "errors": {
    "field": ["Pesan validasi."]
  }
}
```

| HTTP | Makna umum |
| --- | --- |
| `401` | Token autentikasi hilang/tidak valid atau sesi perlu login ulang. |
| `404` | Route/resource tidak ditemukan atau prasyarat data PDF belum dicatat. |
| `422` | Payload tidak valid, transisi status tidak diizinkan, atau aturan relasi/garansi menolak operasi. |
| `429` | Batas laju login atau transkripsi tercapai. |
| `502` | Permintaan Gemini atau proses transkripsi gagal. |
| `503` | Konfigurasi/model layanan AI belum tersedia; atau ekstensi GD tidak aktif untuk PDF pengiriman. |

Contoh error validasi `422` dapat memiliki satu atau lebih key pada `errors`; jangan mengandalkan hanya satu pesan. Respons PDF sukses adalah file, sementara error PDF tetap berupa JSON.