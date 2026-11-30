# Buku Harian

Aplikasi Expo/React Native sederhana untuk melihat, mengedit, memfilter, dan menyimpan diary sebagai favorit.

## Fitur praktikum

- Mengedit judul, isi, dan suasana hati dari rute `edit/[id]`.
- Memfilter diary berdasarkan mood pada Home.
- Melihat jumlah seluruh diary dan jumlah favorit.
- Menambah atau menghapus favorit, termasuk menghapus semua favorit sekaligus.
- Validasi judul minimal 3 karakter serta empty state pada Home dan Favorites.

## State aplikasi

- **Local state** (`useState`) hidup di dalam satu komponen, misalnya nilai filter mood atau teks form sebelum disimpan. State ini tidak dibagikan otomatis ke screen lain dan biasanya hilang ketika komponen dibuat ulang.
- **Global Redux state** disimpan di Redux store dan dapat dibaca atau diubah oleh beberapa screen. Pada aplikasi ini, daftar diary dan status favorit dibagikan antara Home, Favorites, dan halaman edit. Redux memudahkan sinkronisasi antarscreen, tetapi state ini tersimpan di memori selama aplikasi berjalan.
- **Persistent database** menyimpan data di luar siklus hidup aplikasi, misalnya SQLite lokal atau database server. Data dapat dibaca kembali setelah aplikasi ditutup atau perangkat dimulai ulang. Redux sendiri bukan database; agar diary di aplikasi ini tetap ada setelah aplikasi dimulai ulang, store perlu dihubungkan ke penyimpanan persisten.

## Backend MySQL

1. Salin `.env.example` menjadi `.env` dan atur kredensial MySQL. Jangan commit `.env` atau menaruh kredensial database di aplikasi.
2. Jalankan `backend/schema.sql` pada MySQL untuk membuat database, tabel, dan data contoh.
3. Jalankan API dengan `npm run api` (port default 3000).
4. Atur `EXPO_PUBLIC_API_URL` ke alamat komputer yang dapat dijangkau ponsel, misalnya `http://192.168.1.20:3000`, kemudian mulai ulang Expo.
5. Import `postman/Diary API.postman_collection.json` ke Postman. Request koleksi mencakup GET pencarian, POST, PUT favorite, DELETE, dan contoh validasi 400.

Endpoint: `GET /api/diaries?search=kata`, `GET /api/diaries/:id`, `POST /api/diaries`, `PUT /api/diaries/:id`, `DELETE /api/diaries/:id`. Favorite disimpan pada kolom `liked`; Favorites hanya menampilkan catatan dengan `liked = true`. Backend dan layar Edit sama-sama menolak judul di bawah 3 karakter.

### Kasus error jaringan

Jika aplikasi menampilkan pesan “Tidak dapat terhubung ke server”, pastikan MySQL aktif dan `npm run api` masih berjalan. Di ponsel fisik, `localhost` menunjuk ke ponsel itu sendiri; ubah `EXPO_PUBLIC_API_URL` ke IP LAN komputer, pastikan kedua perangkat berada di jaringan yang sama dan izinkan port 3000 pada firewall, lalu restart Expo. Request gagal tidak mengubah status favorit di Redux.

### Bukti Postman

Collection tersedia di `postman/Diary API.postman_collection.json`. Collection dijalankan dengan Postman CLI terhadap MySQL lokal; semua lima request berhasil (termasuk validasi judul 400, tanpa request gagal). Report asli tersedia di `postman/evidence/diary-api-report.html` dan `postman/evidence/diary-api-run.json`. Screenshot baris response:

- GET search: `postman/evidence/get-search.png`
- POST create: `postman/evidence/post-create.png`
- PUT favorite: `postman/evidence/put-favorite.png`
- DELETE diary: `postman/evidence/delete-diary.png`
- Validasi title 400: `postman/evidence/post-title-validation.png`

Screenshot berasal dari HTML run report Postman CLI, bukan tampilan request editor Postman Desktop.

## Menjalankan

```bash
npx expo start
```
