# Teman Perjalanan: album, momen, dan chat berdua

Sudah pernah menjalankan schema versi "Kita"? Buat proyek Supabase baru, atau minta skrip pembaruan.

## 1. Siapkan Supabase
1. Buat proyek gratis di supabase.com. Simpan password database-nya.
2. SQL Editor: jalankan isi `supabase/schema.sql` (sekali saja).
3. Authentication > Users > Add user: buat akun Anda dan akun Fatma (centang Auto Confirm User).
4. Authentication > Sign In / Providers: matikan "Allow new users to sign up".
5. Buka `supabase/daftarkan-anggota.sql`, ganti email dan nama, jalankan di SQL Editor.

## 2. Jalankan di komputer (perlu Node.js 22 atau lebih baru)
1. Salin `.env.example` menjadi `.env`.
2. Isi Project URL dan publishable/anon key (tombol Connect atau Settings > API Keys).
   Jangan pernah memakai secret / service_role key di aplikasi ini.
3. `npm install` lalu `npm run dev`, buka alamat yang muncul.

## 3. Pasang di HP
1. Unggah proyek ke Vercel atau Netlify (build: `npm run build`, folder hasil: `dist`).
   Masukkan dua variabel dari `.env` di pengaturan hosting.
2. Buka alamatnya di HP, pilih "Tambahkan ke layar utama".

## 4. DBeaver (opsional)
Di Supabase klik Connect, pakai data "Session pooler" (host, port, user), database `postgres`,
dan password database. Koneksi ini melewati aturan keamanan, jadi jangan dibagikan.

## Catatan paket gratis
- File 1 GB, maksimal 50 MB per file. Foto dikecilkan otomatis, video tidak.
- Proyek dijeda jika tidak dipakai sekitar 1 minggu; aktifkan lagi dari dashboard.
- Simpan juga salinan asli foto dan video di tempat lain.
- Video dan pesan suara di chat juga memakai kuota 1 GB.
- Status online dan chat langsung memakai Supabase Realtime.
- Notifikasi kenangan muncul di Beranda saat aplikasi dibuka, bukan notifikasi push.
