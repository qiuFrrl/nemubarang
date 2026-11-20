# NemuBarang

Platform **Lost & Found** untuk lingkungan Universitas Sriwijaya (UNSRI). NemuBarang membantu mahasiswa dan civitas akademika melaporkan barang temuan, mencari barang yang hilang, mengajukan klaim kepemilikan, dan mencatat proses serah terima secara terverifikasi.

Aplikasi ini berupa **Single Page Application (SPA)** berbasis React yang terhubung langsung ke **Supabase** untuk autentikasi, database PostgreSQL, dan penyimpanan file.

---

## Daftar Isi

- [Latar Belakang](#latar-belakang)
- [Fitur Utama](#fitur-utama)
- [Peran Pengguna](#peran-pengguna)
- [Tech Stack](#tech-stack)
- [Struktur Project](#struktur-project)
- [Prasyarat](#prasyarat)
- [Cara Menjalankan Project](#cara-menjalankan-project)
  - [1. Clone Repository](#1-clone-repository)
  - [2. Install Dependency](#2-install-dependency)
  - [3. Siapkan Project Supabase](#3-siapkan-project-supabase)
  - [4. Jalankan Schema Database](#4-jalankan-schema-database)
  - [5. Konfigurasi Autentikasi Supabase](#5-konfigurasi-autentikasi-supabase)
  - [6. Konfigurasi Environment Variable](#6-konfigurasi-environment-variable)
  - [7. Jalankan Development Server](#7-jalankan-development-server)
  - [8. Membuat Akun Admin](#8-membuat-akun-admin)
  - [9. Build untuk Production](#9-build-untuk-production)
- [Environment Variable](#environment-variable)
- [Script NPM](#script-npm)
- [Daftar Route](#daftar-route)
- [Alur Penggunaan Website](#alur-penggunaan-website)
  - [A. Alur Pengunjung](#a-alur-pengunjung)
  - [B. Alur Registrasi dan Login](#b-alur-registrasi-dan-login)
  - [C. Alur Melaporkan Barang Temuan](#c-alur-melaporkan-barang-temuan)
  - [D. Alur Melaporkan Barang Hilang](#d-alur-melaporkan-barang-hilang)
  - [E. Alur Mencari Barang](#e-alur-mencari-barang)
  - [F. Alur Mengajukan Klaim](#f-alur-mengajukan-klaim)
  - [G. Alur Verifikasi Klaim oleh Admin](#g-alur-verifikasi-klaim-oleh-admin)
  - [H. Alur Serah Terima Barang](#h-alur-serah-terima-barang)
  - [I. Alur Dashboard Pengguna](#i-alur-dashboard-pengguna)
  - [J. Alur Dashboard Admin](#j-alur-dashboard-admin)
  - [K. Alur Masukan dan Saran](#k-alur-masukan-dan-saran)
  - [L. Alur Lupa dan Reset Password](#l-alur-lupa-dan-reset-password)
- [Status Barang dan Klaim](#status-barang-dan-klaim)
- [Struktur Database](#struktur-database)
- [Penyimpanan File](#penyimpanan-file)
- [Keamanan dan RLS](#keamanan-dan-rls)
- [Troubleshooting](#troubleshooting)
- [Checklist Pengujian Manual](#checklist-pengujian-manual)
- [Deployment](#deployment)
- [Catatan Produksi](#catatan-produksi)
- [Ringkasan Alur Utama](#ringkasan-alur-utama)

---

## Latar Belakang

Informasi barang hilang dan ditemukan di kampus sering tersebar di banyak tempat: grup chat, media sosial, pengumuman manual, dan pesan pribadi. Akibatnya informasi mudah tenggelam, sulit dicari kembali, dan rawan penipuan saat proses pengambilan barang.

NemuBarang menyediakan satu repositori terpusat dengan alur verifikasi berjenjang:

1. Penemu melaporkan barang beserta foto, lokasi, dan pertanyaan verifikasi.
2. Pemilik mencari barang di katalog dan mengajukan klaim.
3. Pemilik menjawab pertanyaan verifikasi dan mengunggah identitas KPM/KTP.
4. Admin membandingkan jawaban dan identitas sebelum menyetujui klaim.
5. Serah terima fisik dicatat oleh admin di Posko Satpam UNSRI.

Tujuan utamanya adalah membuat proses pengembalian barang lebih **cepat, terdata, transparan, dan aman**.

---

## Fitur Utama

### Fitur Publik

- Landing page dengan pencarian cepat.
- Statistik kampus: jumlah laporan, barang kembali, dan barang yang masih dicari.
- Daftar barang temuan terbaru.
- Katalog barang dengan pencarian dan filter:
  - kategori,
  - jenis laporan (`found` / `lost`),
  - urutan terbaru/terlama.
- Halaman detail barang:
  - foto barang,
  - deskripsi,
  - lokasi,
  - tanggal kejadian,
  - status barang,
  - pertanyaan verifikasi (jika ada),
  - tombol bagikan tautan.
- Formulir masukan dan saran untuk pengguna yang sudah login.

### Fitur Pengguna

- Registrasi akun dengan email, nama lengkap, nomor telepon, dan password.
- Login dan logout.
- Konfirmasi email pendaftaran.
- Lupa password dan reset password melalui email.
- Dashboard pengguna:
  - jumlah laporan barang hilang,
  - jumlah laporan barang temuan,
  - jumlah klaim yang masih menunggu,
  - laporan terbaru,
  - klaim terbaru,
  - banner pengambilan barang jika klaim disetujui.
- Membuat laporan barang temuan atau barang hilang.
- Mengunggah foto barang.
- Menambahkan pertanyaan verifikasi dan kunci jawaban untuk barang temuan.
- Melihat detail laporan sendiri.
- Mengedit dan menghapus laporan sendiri.
- Mengajukan klaim kepemilikan.
- Mengunggah foto KPM/KTP sebagai bukti identitas.
- Melihat status klaim di halaman **Klaim Saya**.
- Membatalkan klaim yang masih berstatus `pending`.
- Melihat catatan admin pada klaim yang sudah diproses.
- Mengubah nama lengkap dan nomor telepon di halaman profil.

### Fitur Admin

- Dashboard admin dengan indikator:
  - klaim yang perlu diverifikasi,
  - klaim yang sudah disetujui dan siap diambil,
  - tingkat pengembalian barang,
  - jumlah pengguna terdaftar,
  - total laporan,
  - total masukan.
- Daftar klaim dengan filter status dan pencarian.
- Verifikasi klaim:
  - melihat pertanyaan verifikasi,
  - membandingkan kunci jawaban pelapor dengan jawaban pengklaim,
  - memeriksa foto KPM/KTP,
  - melihat profil pengklaim,
  - menyetujui klaim,
  - menolak klaim beserta alasan.
- Mencatat serah terima fisik barang.
- Melihat dan menghapus masukan pengguna.
- Manajemen pengguna:
  - melihat daftar pengguna,
  - mencari pengguna,
  - menjadikan pengguna sebagai admin,
  - mencabut akses admin.
- Admin dapat mengelola atau mengubah laporan barang melalui halaman detail barang.

---

## Peran Pengguna

| Peran | Akses |
|---|---|
| **Guest / Pengunjung** | Membuka landing page, katalog, detail barang, halaman login, dan registrasi. |
| **User / Pengguna** | Semua fitur publik ditambah dashboard, pelaporan barang, klaim, profil, dan masukan. |
| **Admin** | Semua fitur pengguna ditambah dashboard admin, verifikasi klaim, serah terima, manajemen pengguna, dan moderasi masukan. |

> **Catatan akses:** policy RLS pada tabel `items` saat ini hanya mengizinkan role `authenticated` untuk membaca data. Artinya halaman publik tetap bisa dibuka, tetapi data barang baru muncul setelah pengguna login. Jika katalog ingin benar-benar dapat diakses tanpa login, perlu policy `anon` khusus dengan kolom yang aman.

---

## Tech Stack

| Bagian | Teknologi |
|---|---|
| UI Framework | React 19 |
| Build Tool | Vite 8 |
| Routing | React Router 7 |
| Styling | Tailwind CSS 4 |
| Animasi | Motion |
| Ikon | Lucide React |
| Form Management | React Hook Form 7 |
| Validasi Form | Zod 4 + `@hookform/resolvers` |
| Backend as a Service | Supabase |
| Database | PostgreSQL (Supabase) |
| Autentikasi | Supabase Auth |
| Storage | Supabase Storage |
| Cuaca | Open-Meteo API |

Tidak ada backend Node.js terpisah. Browser berkomunikasi langsung dengan Supabase menggunakan **anon/publishable key** dan dilindungi oleh Row Level Security (RLS).

---

## Struktur Project

```text
nemubarang/
├─ public/
│  └─ favicon.svg
├─ src/
│  ├─ components/
│  │  ├─ common/          # Error boundary, weather widget, dsb.
│  │  ├─ layout/          # Navbar, footer, main layout
│  │  └─ ui/              # Button, input, loading, skeleton
│  ├─ context/
│  │  └─ AuthContext.jsx  # Session, profil, login, register, logout
│  ├─ hooks/
│  │  └─ useAuth.js
│  ├─ lib/
│  │  └─ supabaseClient.js
│  ├─ pages/
│  │  ├─ HomePage.jsx
│  │  ├─ ItemsPage.jsx
│  │  ├─ ItemDetailPage.jsx
│  │  ├─ CreateItemPage.jsx
│  │  ├─ EditItemPage.jsx
│  │  ├─ DashboardPage.jsx
│  │  ├─ MyClaimsPage.jsx
│  │  ├─ ProfilePage.jsx
│  │  ├─ LoginPage.jsx
│  │  ├─ RegisterPage.jsx
│  │  ├─ ForgotPasswordPage.jsx
│  │  ├─ ResetPasswordPage.jsx
│  │  └─ Admin*.jsx
│  ├─ routes/
│  │  ├─ ProtectedRoute.jsx
│  │  ├─ PublicOnlyRoute.jsx
│  │  └─ RoleRoute.jsx
│  ├─ schemas/
│  │  ├─ authSchema.js
│  │  ├─ claimSchema.js
│  │  ├─ itemSchema.js
│  │  ├─ profileSchema.js
│  │  ├─ feedbackSchema.js
│  │  └─ schema.sql      # Schema database Supabase
│  ├─ App.jsx
│  ├─ main.jsx
│  └─ index.css
├─ .env.example
├─ index.html
├─ package.json
├─ package-lock.json
├─ vite.config.js
└─ README.md
```

---

## Prasyarat

Sebelum menjalankan project, pastikan sudah tersedia:

1. **Node.js** versi **20.19+** atau **22.12+**.
2. **npm** versi 10 atau lebih baru.
3. Akun **Supabase** (gratis).
4. Git.
5. Browser modern (Chrome, Edge, Firefox, atau Safari).
6. Koneksi internet untuk mengakses Supabase dan API cuaca.

Cek versi Node dan npm:

```bash
node --version
npm --version
```

Jika Node.js belum terpasang, unduh dari [nodejs.org](https://nodejs.org/).

---

## Cara Menjalankan Project

### 1. Clone Repository

```bash
git clone <URL_REPOSITORY>
cd nemubarang
```

Jika project sudah ada di komputer, cukup masuk ke folder project:

```bash
cd C:\Users\<nama-user>\Documents\nemubarang
```

---

### 2. Install Dependency

```bash
npm install
```

Perintah ini akan mengunduh semua dependency yang tercatat di `package.json`, termasuk React, Vite, Supabase, React Hook Form, Zod, Tailwind CSS, Motion, dan Lucide.

Jika ingin instalasi yang lebih ketat mengikuti `package-lock.json`:

```bash
npm ci
```

---

### 3. Siapkan Project Supabase

1. Buka [https://supabase.com](https://supabase.com) dan login.
2. Klik **New Project**.
3. Isi:
   - **Name**: misalnya `nemubarang`
   - **Database Password**: simpan password ini dengan aman
   - **Region**: pilih region terdekat, misalnya Singapore
4. Tunggu proses provisioning selesai.
5. Buka menu **Project Settings → API**.
6. Catat dua nilai berikut:
   - **Project URL**
   - **anon public key** atau **publishable key**

> Jangan pernah memakai **service_role key** di frontend. Key tersebut hanya untuk server dan tidak boleh dimasukkan ke environment variable Vite.

---

### 4. Jalankan Schema Database

Schema database tersedia di:

```text
src/schemas/schema.sql
```

Langkah-langkah:

1. Buka project Supabase.
2. Masuk ke **SQL Editor**.
3. Klik **New Query**.
4. Copy seluruh isi `src/schemas/schema.sql`.
5. Paste ke SQL Editor.
6. Klik **Run**.

Schema tersebut akan membuat:

- Tabel `profiles`
- Tabel `items`
- Tabel `claims`
- Tabel `feedback`
- Function `public.is_admin()`
- Trigger `handle_new_user` untuk membuat profil otomatis saat registrasi
- Row Level Security (RLS) untuk setiap tabel
- Bucket storage `item-photos`
- Policy upload foto

> **Penting:** jalankan schema pada project Supabase yang masih baru/kosong. File schema menggunakan `create table` tanpa `if not exists`, sehingga jika dijalankan berulang pada database yang sudah memiliki tabel, akan muncul error “relation already exists”. Untuk mengulang dari awal, buat project Supabase baru atau hapus tabel terlebih dahulu secara manual.

Verifikasi bahwa tabel sudah dibuat:

```sql
select table_name
from information_schema.tables
where table_schema = 'public'
order by table_name;
```

Hasil yang diharapkan:

```text
claims
feedback
items
profiles
```

---

### 5. Konfigurasi Autentikasi Supabase

Masuk ke **Authentication → Providers → Email** dan pastikan provider Email aktif.

#### Opsi A — Email confirmation aktif

Cocok untuk production atau pengujian alur verifikasi email.

1. Aktifkan **Confirm email**.
2. Setelah registrasi, pengguna harus membuka tautan konfirmasi di email sebelum bisa login.
3. Jika email tidak masuk, periksa folder spam atau konfigurasi SMTP.

#### Opsi B — Email confirmation nonaktif

Cocok untuk development cepat.

1. Nonaktifkan **Confirm email**.
2. Setelah registrasi, pengguna langsung mendapat session dan diarahkan ke dashboard.

#### Konfigurasi Redirect URL

Masuk ke **Authentication → URL Configuration**.

Untuk development:

- **Site URL**:

  ```text
  http://localhost:5173
  ```

- **Redirect URLs**:

  ```text
  http://localhost:5173/reset-password
  ```

Untuk production, tambahkan juga:

```text
https://domain-anda.com
https://domain-anda.com/reset-password
```

Redirect URL ini diperlukan agar tautan reset password mengarah kembali ke halaman `/reset-password`.

---

### 6. Konfigurasi Environment Variable

Copy file contoh:

**PowerShell (Windows):**

```powershell
Copy-Item .env.example .env.local
```

**macOS/Linux:**

```bash
cp .env.example .env.local
```

Buka `.env.local` dan isi:

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=isi_anon_key_atau_publishable_key_anda
VITE_WEATHER_API_URL=https://api.open-meteo.com/v1/forecast?latitude=-3.22&longitude=104.65&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability&timezone=Asia%2FJakarta&forecast_days=1
```

Contoh nilai:

- `VITE_SUPABASE_URL`: `https://abcdefghijklmnop.supabase.co`
- `VITE_SUPABASE_ANON_KEY`: string panjang dari Supabase Dashboard

Vite akan memuat file `.env.local`, `.env`, dan varian mode lainnya. File `.env` dan `.env.local` sudah masuk `.gitignore`, jadi tidak akan ikut ter-commit.

---

### 7. Jalankan Development Server

```bash
npm run dev
```

Output yang muncul kurang lebih:

```text
VITE v8.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

Buka:

```text
http://localhost:5173
```

Jika port 5173 sudah dipakai:

```bash
npm run dev -- --port 5174
```

Agar bisa diakses dari HP di jaringan yang sama:

```bash
npm run dev -- --host
```

---

### 8. Membuat Akun Admin

Registrasi biasa akan membuat akun dengan role `user`. Untuk membuat admin:

1. Registrasi akun melalui halaman `/register`.
2. Konfirmasi email jika email confirmation aktif.
3. Buka **Supabase → SQL Editor**.
4. Jalankan query berikut, ganti email sesuai akun admin:

```sql
update public.profiles p
set role = 'admin'
from auth.users u
where p.id = u.id
  and u.email = 'admin@example.com';
```

5. Login ulang atau refresh halaman.
6. Menu **Admin** akan muncul di navbar.
7. Buka `/admin`.

Verifikasi role:

```sql
select
  p.id,
  p.full_name,
  p.role,
  u.email
from public.profiles p
join auth.users u on u.id = p.id
order by p.created_at desc;
```

> Jika profil tidak otomatis dibuat, pastikan trigger `on_auth_user_created` dan function `handle_new_user` berhasil dijalankan dari `schema.sql`.

---

### 9. Build untuk Production

Membuat build production:

```bash
npm run build
```

Hasil build akan berada di folder:

```text
dist/
```

Melihat hasil build secara lokal:

```bash
npm run preview
```

Preview biasanya berjalan di:

```text
http://localhost:4173
```

---

## Environment Variable

| Variable | Wajib | Keterangan |
|---|---|---|
| `VITE_SUPABASE_URL` | Ya | URL project Supabase, format `https://xxxx.supabase.co`. |
| `VITE_SUPABASE_ANON_KEY` | Ya | Anon public key atau publishable key dari Supabase. |
| `VITE_WEATHER_API_URL` | Tidak | Endpoint Open-Meteo. Jika kosong, aplikasi memakai URL default. |

Contoh isi `.env.example`:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_WEATHER_API_URL=https://api.open-meteo.com/v1/forecast?latitude=-3.22&longitude=104.65&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability&timezone=Asia%2FJakarta&forecast_days=1
```

---

## Script NPM

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan development server Vite. |
| `npm run build` | Membuat build production ke folder `dist/`. |
| `npm run preview` | Menjalankan preview lokal dari hasil build. |

Saat ini belum ada script lint atau test otomatis di `package.json`.

---

## Daftar Route

| Route | Akses | Halaman |
|---|---|---|
| `/` | Publik | Landing page |
| `/items` | Publik | Katalog barang |
| `/items/:id` | Publik | Detail barang |
| `/login` | Guest only | Login |
| `/register` | Guest only | Registrasi |
| `/forgot-password` | Guest only | Lupa password |
| `/reset-password` | Publik | Reset password dari email |
| `/dashboard` | Login | Dashboard pengguna |
| `/items/create` | Login | Buat laporan barang |
| `/items/:id/edit` | Login | Edit laporan barang |
| `/my-claims` | Login | Daftar klaim pengguna |
| `/profile` | Login | Profil pengguna |
| `/admin` | Admin | Dashboard admin |
| `/admin/claims` | Admin | Verifikasi klaim |
| `/admin/users` | Admin | Manajemen pengguna |
| `/admin/feedback` | Admin | Moderasi masukan |
| `*` | Publik | Halaman 404 |

Route yang dilindungi menggunakan:

- `ProtectedRoute` untuk memastikan pengguna sudah login.
- `RoleRoute` untuk memastikan role sesuai, misalnya hanya `admin`.
- `PublicOnlyRoute` untuk mencegah user yang sudah login membuka halaman login/register.

---

## Alur Penggunaan Website

### A. Alur Pengunjung

1. Pengunjung membuka `/`.
2. Pengunjung melihat hero, statistik kampus, barang temuan terbaru, penjelasan cara kerja, dan formulir masukan.
3. Pengunjung dapat membuka `/items` untuk melihat katalog.
4. Pengunjung dapat memakai pencarian dan filter kategori/jenis/urutan.
5. Pengunjung membuka `/items/:id` untuk melihat detail barang.
6. Jika belum login, pengunjung diarahkan untuk masuk sebelum mengajukan klaim atau membuat laporan.

> Pada konfigurasi RLS saat ini, data barang dibaca oleh role `authenticated`. Untuk melihat isi katalog, pengguna perlu login terlebih dahulu.

---

### B. Alur Registrasi dan Login

#### Registrasi

1. Buka `/register`.
2. Isi:
   - nama lengkap,
   - email,
   - nomor telepon,
   - password,
   - konfirmasi password.
3. Klik **Daftar**.
4. Jika email confirmation aktif:
   - pengguna melihat halaman “Pendaftaran Berhasil”,
   - pengguna membuka tautan konfirmasi di email,
   - setelah dikonfirmasi, pengguna login.
5. Jika email confirmation nonaktif:
   - pengguna langsung mendapat session,
   - diarahkan ke `/dashboard`.
6. Trigger database `handle_new_user` otomatis membuat baris di tabel `profiles`.

#### Login

1. Buka `/login`.
2. Masukkan email dan password.
3. Klik **Masuk**.
4. Setelah berhasil, pengguna diarahkan ke:
   - halaman asal jika sebelumnya diarahkan dari route terproteksi, atau
   - `/dashboard`.

#### Logout

1. Klik tombol **Keluar** di navbar, atau
2. Buka `/profile` lalu klik **Keluar (Sign Out)**.
3. Session dihapus dan pengguna kembali ke halaman publik.

---

### C. Alur Melaporkan Barang Temuan

1. Login sebagai user.
2. Buka `/items/create` atau klik **Laporkan Barang**.
3. Pilih jenis laporan **Barang Ditemukan**.
4. Isi:
   - judul barang,
   - kategori,
   - deskripsi,
   - lokasi penemuan,
   - tanggal kejadian.
5. Isi bagian verifikasi:
   - **Pertanyaan Verifikasi**: pertanyaan yang hanya bisa dijawab pemilik asli.
   - **Jawaban Benar**: kunci jawaban rahasia yang nanti dibandingkan admin.
6. Unggah foto barang (opsional, maksimal 5MB).
7. Klik **Buat Laporan**.
8. Sistem mengunggah foto ke Supabase Storage, lalu menyimpan data ke tabel `items`.
9. Pengguna diarahkan ke `/items/:id`.
10. Barang muncul di katalog dengan status `open`.

Contoh pertanyaan verifikasi:

- “Apa warna casing laptop ini?”
- “Stiker apa yang ada di bagian belakang?”
- “Apa isi kantong depan tas ini?”

---

### D. Alur Melaporkan Barang Hilang

1. Login sebagai user.
2. Buka `/items/create`.
3. Pilih jenis laporan **Barang Hilang**.
4. Isi judul, kategori, deskripsi, lokasi terakhir, dan tanggal kejadian.
5. Bagian pertanyaan verifikasi tidak ditampilkan untuk laporan barang hilang.
6. Unggah foto barang jika ada.
7. Klik **Buat Laporan**.
8. Laporan tersimpan dengan status `open` dan tipe `lost`.
9. Jika ada pengguna lain yang menemukan barang tersebut, mereka membuka detail laporan dan memilih **Antarkan ke Posko**.
10. Barang diantar ke Posko Satpam UNSRI, lalu petugas memeriksa penerimaannya secara manual.
11. Admin memproses pemberitahuan tersebut. Setelah dikonfirmasi, status laporan menjadi `claimed` dan pemilik melihat pemberitahuan di dashboard untuk datang ke posko.

---

### E. Alur Mencari Barang

1. Buka `/items`.
2. Gunakan kolom pencarian untuk mencari:
   - judul,
   - deskripsi,
   - lokasi.
3. Gunakan filter:
   - kategori,
   - jenis laporan,
   - urutan terbaru/terlama.
4. Klik kartu barang untuk membuka `/items/:id`.
5. Di halaman detail, pengguna melihat:
   - foto,
   - deskripsi,
   - kategori,
   - lokasi,
   - tanggal,
   - status,
   - pertanyaan verifikasi.
6. Jika barang adalah milik sendiri, muncul tombol **Ubah Laporan**.
7. Jika user adalah admin, muncul tombol **Kelola / Ubah Barang (Admin)**.
8. Jika barang masih `open` dan bukan milik sendiri, muncul form **Ajukan Klaim**.
9. Jika barang sudah `claimed` atau `returned`, form klaim diganti informasi bahwa barang tidak menerima klaim baru.

---

### F. Alur Mengajukan Klaim

Prasyarat:

- Pengguna sudah login.
- Barang berstatus `open`.
- Pengguna bukan pemilik/pelapor barang.
- Pengguna belum memiliki klaim `pending` untuk barang tersebut.

Langkah:

1. Buka detail barang.
2. Isi **Jawaban Verifikasi**:
   - jika barang punya pertanyaan, jawab pertanyaan tersebut,
   - jika tidak ada pertanyaan, jelaskan bukti kepemilikan.
3. Unggah **Foto KPM / KTP**:
   - format JPG, PNG, atau WEBP,
   - maksimal 5MB.
4. Klik **Kirim Klaim**.
5. Sistem:
   - mengunggah foto identitas ke Supabase Storage,
   - menyimpan klaim ke tabel `claims` dengan status `pending`.
6. Halaman menampilkan pesan “Klaim berhasil dikirim”.
7. Pengguna dapat memantau klaim di `/my-claims`.

Aturan klaim:

- Satu pengguna dapat mengajukan klaim untuk barang yang berbeda.
- Beberapa pengguna dapat mengklaim barang yang sama.
- Klaim yang masih `pending` dapat dibatalkan pengguna.
- Klaim yang sudah `approved` atau `rejected` tidak dapat dibatalkan pengguna.
- Jika klaim ditolak, barang tetap `open`.

---

### G. Alur Verifikasi Klaim oleh Admin

1. Login sebagai admin.
2. Buka `/admin` atau `/admin/claims`.
3. Pada dashboard admin, lihat kartu **Klaim Perlu Verifikasi**.
4. Buka daftar klaim dan pilih klaim `pending`.
5. Admin melihat:
   - data barang,
   - pertanyaan verifikasi,
   - kunci jawaban pelapor,
   - jawaban pengklaim,
   - nama, telepon, dan profil pengklaim,
   - foto KPM/KTP,
   - status klaim.
6. Admin membandingkan jawaban dan identitas.
7. Pilih tindakan:

#### Setujui Klaim

1. Klik **Setujui Klaim**.
2. Modal konfirmasi muncul.
3. Admin dapat menambahkan catatan pengambilan.
4. Klik **Ya, Setujui Klaim**.
5. Sistem:
   - mengubah status klaim menjadi `approved`,
   - mengubah status barang menjadi `claimed`,
   - menyimpan catatan admin.
6. Pengguna melihat tiket pengambilan di `/my-claims`.

#### Tolak Klaim

1. Klik **Tolak Klaim**.
2. Pilih alasan cepat atau tulis alasan manual.
3. Alasan wajib diisi minimal 5 karakter.
4. Klik **Ya, Tolak Klaim**.
5. Sistem mengubah status klaim menjadi `rejected` dan menyimpan catatan admin.
6. Barang tetap berstatus `open`.

---

### H. Alur Serah Terima Barang

1. Klaim sudah berstatus `approved`.
2. Pemilik datang ke Posko Satpam UNSRI dengan KPM/KTP asli.
3. Admin membuka `/admin/claims`.
4. Pada klaim `approved`, klik **Tandai Sudah Diserahkan**.
5. Konfirmasi bahwa barang benar-benar sudah diterima pemilik.
6. Sistem mengubah status barang menjadi `returned`.
7. Barang tidak lagi muncul sebagai barang yang bisa diklaim.
8. Statistik “Berhasil Kembali” dan “Tingkat Pengembalian” bertambah.

---

### I. Alur Dashboard Pengguna

1. Setelah login, buka `/dashboard`.
2. Pengguna melihat:
   - sapaan dan role,
   - jumlah barang hilang yang dilaporkan,
   - jumlah barang temuan yang dilaporkan,
   - jumlah klaim pending,
   - laporan terbaru,
   - klaim terbaru.
3. Jika ada klaim `approved` yang barangnya belum `returned`, muncul banner:
   - “Klaim Disetujui • Siap Diambil di Kampus”,
   - instruksi membawa KPM/KTP asli,
   - ID klaim,
   - tombol menuju `/my-claims`.
4. Dari dashboard pengguna dapat:
   - membuat laporan baru,
   - membuka detail laporan,
   - membuka klaim,
   - menuju profil.

---

### J. Alur Dashboard Admin

1. Login sebagai admin.
2. Buka `/admin`.
3. Admin melihat:
   - jumlah klaim pending,
   - jumlah klaim siap diambil,
   - tingkat pengembalian,
   - jumlah pengguna,
   - total laporan,
   - total masukan.
4. Tab **Antrean Klaim Perlu Verifikasi** menampilkan klaim pending terbaru.
5. Tab **Masukan & Saran Pengguna** menampilkan masukan terbaru.
6. Menu admin:
   - `/admin/claims` untuk verifikasi klaim dan serah terima,
   - `/admin/users` untuk manajemen role,
   - `/admin/feedback` untuk melihat dan menghapus masukan.
7. Admin dapat membuka detail barang dan memilih **Kelola / Ubah Barang (Admin)**.

#### Manajemen Pengguna

1. Buka `/admin/users`.
2. Cari pengguna berdasarkan nama, nomor telepon, atau role.
3. Klik **Jadikan Admin** untuk menaikkan role.
4. Klik **Turunkan ke Pengguna** untuk mencabut akses admin.
5. Konfirmasi perubahan role.
6. Admin tidak dapat mengubah role dirinya sendiri dari halaman ini.

---

### K. Alur Masukan dan Saran

1. Login sebagai user.
2. Buka landing page `/`.
3. Scroll ke bagian **Masukan & Saran**.
4. Tulis masukan (minimal 5 karakter).
5. Klik **Kirim**.
6. Data masuk ke tabel `feedback`.
7. Admin melihat masukan di:
   - `/admin`, tab masukan, atau
   - `/admin/feedback`.
8. Admin dapat membalas lewat email pengguna atau menghapus masukan.

> Pengunjung yang belum login dapat melihat formulir, tetapi textarea dan tombol kirim dinonaktifkan.

---

### L. Alur Lupa dan Reset Password

#### Lupa Password

1. Buka `/forgot-password`.
2. Masukkan email terdaftar.
3. Klik **Kirim Tautan Reset**.
4. Supabase mengirim email berisi tautan reset.
5. Halaman menampilkan konfirmasi bahwa email sudah dikirim.

#### Reset Password

1. Buka tautan dari email.
2. Pengguna diarahkan ke `/reset-password`.
3. Jika session recovery valid, form password baru muncul.
4. Isi password baru dan konfirmasi.
5. Klik **Simpan Password Baru**.
6. Password diperbarui.
7. Pengguna dapat login dengan password baru.

> Pastikan `http://localhost:5173/reset-password` sudah ditambahkan ke Redirect URLs Supabase.

---

## Status Barang dan Klaim

### Status Barang (`items.status`)

| Status | Arti | Efek |
|---|---|---|
| `open` | Barang tersedia | Masih bisa diklaim |
| `claimed` | Klaim disetujui | Menunggu pengambilan fisik |
| `returned` | Barang sudah diserahkan | Proses selesai |

Alur status:

```text
open ──(klaim disetujui)──> claimed ──(serah terima)──> returned
```

### Status Klaim (`claims.status`)

| Status | Arti | Efek |
|---|---|---|
| `pending` | Menunggu verifikasi admin | Dapat dibatalkan pengguna |
| `approved` | Klaim disetujui | Menunggu pengambilan barang |
| `rejected` | Klaim ditolak | Barang tetap `open` |

Alur status:

```text
pending ──(disetujui admin)──> approved
pending ──(ditolak admin)────> rejected
```

---

## Struktur Database

### Tabel `profiles`

Menyimpan profil pengguna yang terhubung ke `auth.users`.

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid | Primary key, referensi ke `auth.users.id` |
| `full_name` | text | Nama lengkap |
| `phone` | varchar | Nomor telepon |
| `role` | text | `user` atau `admin` |
| `created_at` | timestamptz | Waktu pembuatan profil |

### Tabel `items`

Menyimpan laporan barang hilang/temuan.

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | bigint | Primary key |
| `finder_id` | uuid | Pelapor, referensi ke `profiles.id` |
| `title` | varchar | Judul barang |
| `description` | text | Deskripsi |
| `type` | text | `found` atau `lost` |
| `kategori` | text | Kategori barang |
| `location` | text | Lokasi |
| `event_date` | date | Tanggal kejadian |
| `image_url` | text | URL foto barang |
| `verification_question` | text | Pertanyaan verifikasi |
| `verification_answer` | text | Kunci jawaban |
| `status` | text | `open`, `claimed`, `returned` |
| `created_at` | timestamptz | Waktu dibuat |

Kategori yang tersedia:

- `elektronik`
- `dokumen`
- `tas`
- `dompet`
- `pakaian`
- `kunci`
- `lainnya`

### Tabel `claims`

Menyimpan klaim kepemilikan.

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | bigint | Primary key |
| `item_id` | bigint | Barang yang diklaim |
| `claimant_id` | uuid | Pengklaim |
| `message` | text | Jawaban verifikasi |
| `identity_photo_url` | text | URL foto KPM/KTP |
| `status` | text | `pending`, `approved`, `rejected` |
| `admin_note` | text | Catatan admin |
| `created_at` | timestamptz | Waktu klaim |

### Tabel `feedback`

Menyimpan masukan dan saran.

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | bigint | Primary key |
| `user_id` | uuid | Pengirim, boleh null jika user dihapus |
| `name` | text | Nama pengirim |
| `email` | text | Email pengirim |
| `message` | text | Isi masukan |
| `created_at` | timestamptz | Waktu dibuat |

### Relasi

```text
auth.users 1 ─── 1 profiles
profiles   1 ─── N items   (finder_id)
profiles   1 ─── N claims  (claimant_id)
items      1 ─── N claims  (item_id)
profiles   1 ─── N feedback (user_id)
```

---

## Penyimpanan File

Bucket yang digunakan:

```text
item-photos
```

Digunakan untuk:

- Foto barang: `{user_id}/{timestamp}.{ext}`
- Foto identitas KTP/KPM: `identities/{user_id}/{timestamp}.{ext}`

Ketentuan upload:

- Maksimal 5MB.
- Foto identitas hanya menerima JPG, PNG, dan WEBP.
- Foto barang menerima `image/*`.

> Bucket `item-photos` saat ini dibuat sebagai **public bucket** di `schema.sql`. Tinjau ulang konfigurasi ini sebelum production, terutama karena bucket yang sama dipakai untuk foto identitas.

---

## Keamanan dan RLS

NemuBarang memakai Row Level Security Supabase. Ringkasan policy:

### `profiles`

- Pengguna hanya dapat membaca profil sendiri.
- Admin dapat membaca semua profil.
- Pengguna hanya dapat mengubah profil sendiri dan tidak dapat mengubah role.
- Admin dapat mengubah role pengguna lain.

### `items`

- Semua user `authenticated` dapat membaca item.
- User hanya dapat membuat item dengan `finder_id = auth.uid()`.
- Pemilik item atau admin dapat mengubah item.
- Pemilik item atau admin dapat menghapus item.

### `claims`

- Pengguna hanya dapat membaca klaim miliknya sendiri.
- Admin dapat membaca semua klaim.
- Pengguna hanya dapat membuat klaim atas namanya sendiri.
- Pengguna tidak dapat mengklaim item miliknya sendiri.
- Pengguna dapat menghapus klaim sendiri yang masih `pending` atau admin dapat menghapus klaim.
- Admin dapat mengubah status klaim.

### `feedback`

- Pengguna login dapat mengirim masukan.
- Hanya admin yang dapat membaca semua masukan.
- Hanya admin yang dapat menghapus masukan.

### Prinsip Keamanan

1. **Anon key boleh ada di frontend** karena hanya berisi hak akses terbatas dan dilindungi RLS.
2. **Service role key tidak boleh ada di frontend**.
3. Semua validasi penting tetap harus dijaga di database, bukan hanya di form.
4. File identitas harus diperlakukan sebagai data sensitif.

---

## Troubleshooting

### `supabaseUrl is required`

**Penyebab:** environment variable belum terbaca.

**Solusi:**

1. Pastikan file `.env.local` atau `.env` ada di root project.
2. Pastikan nama variable diawali `VITE_`.
3. Restart `npm run dev` setelah mengubah env.

---

### Halaman kosong atau error 401

**Penyebab:** URL atau anon key salah.

**Solusi:**

1. Buka **Supabase → Project Settings → API**.
2. Copy ulang **Project URL** dan **anon key**.
3. Jangan menambahkan `/rest/v1` pada `VITE_SUPABASE_URL`.
4. Restart development server.

---

### Registrasi berhasil tetapi tidak bisa login

**Penyebab:** email confirmation aktif dan email belum dikonfirmasi.

**Solusi:**

1. Buka email dan klik tautan konfirmasi.
2. Periksa folder spam.
3. Untuk development, nonaktifkan **Confirm email** di Supabase.
4. Cek status user:

```sql
select email, email_confirmed_at
from auth.users
order by created_at desc;
```

---

### Data barang tidak muncul

**Penyebab umum:**

1. Belum login, sedangkan policy `items_select` hanya untuk `authenticated`.
2. Schema belum dijalankan.
3. RLS aktif tetapi policy belum dibuat.
4. Environment mengarah ke project Supabase yang salah.

**Solusi:**

1. Login terlebih dahulu.
2. Cek isi tabel:

```sql
select id, title, status, created_at
from public.items
order by created_at desc;
```

3. Cek policy:

```sql
select schemaname, tablename, policyname, roles, cmd, qual
from pg_policies
where schemaname = 'public'
order by tablename, policyname;
```

---

### Menu Admin tidak muncul

**Penyebab:** role profil masih `user`, atau profil belum termuat.

**Solusi:**

1. Cek role:

```sql
select id, full_name, role
from public.profiles;
```

2. Ubah role:

```sql
update public.profiles
set role = 'admin'
where id = 'UUID_USER';
```

3. Logout lalu login kembali.
4. Refresh halaman.

---

### Upload foto gagal

**Penyebab:**

1. Bucket `item-photos` belum ada.
2. Policy upload belum dibuat.
3. File lebih dari 5MB.
4. Format file tidak didukung.

**Solusi:**

1. Cek bucket di **Supabase → Storage**.
2. Jalankan ulang bagian storage dari `schema.sql` jika perlu.
3. Pastikan user sudah login.
4. Cek pesan error di console browser.

---

### Tautan reset password mengarah ke halaman yang salah

**Penyebab:** Redirect URL belum dikonfigurasi.

**Solusi:**

1. Buka **Authentication → URL Configuration**.
2. Set **Site URL** ke `http://localhost:5173`.
3. Tambahkan `http://localhost:5173/reset-password` ke Redirect URLs.
4. Untuk production, tambahkan domain production.

---

### `relation "profiles" already exists`

**Penyebab:** `schema.sql` dijalankan lebih dari sekali pada database yang sama.

**Solusi:**

1. Gunakan project Supabase baru, atau
2. Hapus tabel yang sudah ada secara manual, atau
3. Buat script migrasi terpisah untuk perubahan schema.

---

### Port 5173 sudah digunakan

**Solusi:**

```bash
npm run dev -- --port 5174
```

---

## Checklist Pengujian Manual

Gunakan dua akun berbeda untuk menguji alur klaim: satu sebagai penemu, satu sebagai pemilik/pengklaim.

### Setup

- [ ] `npm install` berhasil.
- [ ] `.env.local` berisi URL dan anon key.
- [ ] `schema.sql` berhasil dijalankan.
- [ ] Tabel `profiles`, `items`, `claims`, dan `feedback` ada.
- [ ] Bucket `item-photos` ada.
- [ ] Akun admin sudah dibuat.

### Autentikasi

- [ ] Registrasi akun baru berhasil.
- [ ] Email konfirmasi diterima jika diaktifkan.
- [ ] Login berhasil.
- [ ] Logout berhasil.
- [ ] Lupa password mengirim email.
- [ ] Reset password mengubah password.

### Barang

- [ ] User dapat membuat laporan barang temuan.
- [ ] User dapat membuat laporan barang hilang.
- [ ] Foto barang berhasil diunggah.
- [ ] Barang muncul di katalog.
- [ ] Pencarian dan filter bekerja.
- [ ] Detail barang menampilkan data dengan benar.
- [ ] Pemilik dapat mengedit laporan.
- [ ] Pemilik dapat menghapus laporan.
- [ ] Admin dapat mengedit laporan.

### Klaim

- [ ] User lain dapat membuka form klaim.
- [ ] Klaim tanpa foto identitas ditolak oleh UI.
- [ ] Klaim berhasil dikirim.
- [ ] Klaim muncul di `/my-claims`.
- [ ] Klaim pending dapat dibatalkan.
- [ ] User tidak dapat mengklaim barang miliknya sendiri.

### Admin

- [ ] Admin dapat melihat klaim pending.
- [ ] Admin dapat melihat jawaban pengklaim.
- [ ] Admin dapat melihat foto identitas.
- [ ] Admin dapat menyetujui klaim.
- [ ] Admin dapat menolak klaim dengan alasan.
- [ ] Status barang berubah menjadi `claimed` setelah approval.
- [ ] Admin dapat menandai serah terima.
- [ ] Status barang berubah menjadi `returned`.
- [ ] Admin dapat mengubah role pengguna.
- [ ] Admin dapat melihat dan menghapus masukan.

### Masukan

- [ ] User login dapat mengirim masukan.
- [ ] Pengunjung tanpa login tidak dapat mengirim.
- [ ] Masukan muncul di dashboard admin.
- [ ] Admin dapat menghapus masukan.

---

## Deployment

Aplikasi ini adalah SPA statis dan dapat di-deploy ke Vercel, Netlify, Cloudflare Pages, atau hosting statis lainnya.

### Build

```bash
npm run build
```

Output:

```text
dist/
```

### Environment Variable Production

Tambahkan:

```env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=xxxx
VITE_WEATHER_API_URL=https://api.open-meteo.com/v1/forecast?...
```

### SPA Fallback

Karena memakai React Router, semua route harus diarahkan ke `index.html`.

Contoh konfigurasi Netlify (`_redirects`):

```text
/*  /index.html  200
```

Contoh konfigurasi Vercel (`vercel.json`):

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### Supabase Production URL

Jangan lupa menambahkan domain production ke:

- **Authentication → URL Configuration → Site URL**
- **Authentication → URL Configuration → Redirect URLs**

Contoh:

```text
https://nemubarang.example.com
https://nemubarang.example.com/reset-password
```

---

## Catatan Produksi

Sebelum digunakan secara luas, tinjau kembali:

1. **Kebijakan bucket storage**, terutama karena foto KTP/KPM bersifat sensitif.
2. **Policy RLS** untuk memastikan pengguna tidak dapat membaca atau mengubah data yang bukan haknya.
3. **Validasi di database**, bukan hanya di form frontend.
4. **Backup database** dan retensi data.
5. **Email SMTP** untuk pengiriman konfirmasi dan reset password.
6. **Rate limiting** dan pencegahan spam klaim/masukan.
7. **Audit log** untuk tindakan admin seperti approval, rejection, dan perubahan role.
8. **Kebijakan privasi** terkait penyimpanan dokumen identitas.

---

## Ringkasan Alur Utama

```text
Penemu
  └─ Registrasi/Login
      └─ Buat laporan barang temuan
          └─ Isi pertanyaan + kunci jawaban
              └─ Upload foto
                  └─ Barang tampil di katalog

Pemilik
  └─ Registrasi/Login
      └─ Cari barang
          └─ Buka detail
              └─ Ajukan klaim
                  ├─ Jawab pertanyaan verifikasi
                  └─ Upload KPM/KTP
                      └─ Klaim menjadi pending

Admin
  └─ Login sebagai admin
      └─ Buka verifikasi klaim
          ├─ Bandingkan jawaban
          ├─ Periksa identitas
          ├─ Setujui → barang claimed
          └─ Tolak → barang tetap open
              └─ Serah terima fisik
                  └─ Barang returned
```
