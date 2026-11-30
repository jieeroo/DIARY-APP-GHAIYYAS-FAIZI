# Laporan Proyek Buku Harian

| Informasi | Keterangan |
| --- | --- |
| Nama proyek | Buku Harian (Diary App) |
| Platform | Android, iOS, dan Web melalui Expo / React Native |
| Backend | Node.js, Express, MySQL |
| Pengujian API | Postman CLI |
| Tanggal pengujian | 30 November 2026 |
| Nama / NIM | _(isi sesuai identitas)_ |

## Ringkasan

Proyek ini mengembangkan aplikasi buku harian dengan fitur pencarian, edit catatan, dan daftar favorit. Data diary disediakan oleh API Express dan disimpan pada MySQL. Perubahan favorite menggunakan `PUT` sehingga nilai `liked` tersimpan di database. Aplikasi juga membatasi pengiriman request berulang, memvalidasi judul, menampilkan waktu pembuatan catatan, serta menangani kegagalan jaringan.

## Tujuan

- Menghubungkan aplikasi Expo dengan API backend dan database MySQL.
- Menyediakan operasi baca, tambah, edit, dan hapus diary melalui API.
- Menyimpan status favorite secara persisten melalui kolom `liked`.
- Memvalidasi judul minimal tiga karakter pada aplikasi dan backend.
- Memverifikasi response API menggunakan Postman.

## Teknologi dan arsitektur

- **Frontend:** Expo SDK 58, React Native, Expo Router, Redux Toolkit.
- **Backend:** Node.js dan Express.
- **Database:** MySQL, menggunakan driver `mysql2`.
- **API client:** `fetch` dari aplikasi, Postman CLI untuk pemeriksaan endpoint.

Alur data: layar aplikasi mengirim HTTP request ke Express; Express menjalankan query parameterized ke tabel `diaries`; response JSON kemudian diperbarui ke Redux dan ditampilkan pada layar. Kredensial database hanya digunakan backend melalui `.env` dan tidak ditanam ke aplikasi mobile.

## Fitur yang diimplementasikan

1. **Favorite persisten:** tombol hati mengirim `PUT /api/diaries/:id` dengan `{ "liked": true|false }`. Redux diperbarui setelah server berhasil menyimpan perubahan.
2. **Favorites Screen:** menampilkan entry yang memiliki `liked = true`; tombol Hapus Semua juga mengirim update ke backend.
3. **Validasi judul:** judul setelah trim harus memiliki setidaknya tiga karakter. Frontend menampilkan pesan validasi dan backend mengembalikan HTTP 400 untuk data tidak valid.
4. **Pencarian:** Home menggunakan `GET /api/diaries?search=kata`; server mencari kecocokan pada judul atau isi catatan.
5. **Pencegahan request ganda:** kontrol favorite, simpan, hapus diary, dan Hapus Semua dinonaktifkan selama request berlangsung.
6. **Konfirmasi keluar dari Edit:** navigasi keluar dicegat selama form berubah; pengguna dapat melanjutkan edit atau membuang perubahan.
7. **Timestamp detail:** layar Edit/Detail menampilkan nilai `created_at` dari database.
8. **Kasus error jaringan:** kegagalan koneksi ditampilkan kepada pengguna. Favorite tidak berubah di Redux jika `PUT` gagal.

## Struktur database

Database `diary_app` memiliki tabel `diaries` dengan kolom:

| Kolom | Tipe | Kegunaan |
| --- | --- | --- |
| `id` | BIGINT, auto increment | Kunci utama diary |
| `title` | VARCHAR(80) | Judul, minimal 3 karakter |
| `body` | TEXT | Isi diary |
| `mood` | VARCHAR(24) | Suasana hati |
| `liked` | BOOLEAN | Status favorite |
| `created_at` | TIMESTAMP | Waktu pembuatan otomatis |

Skema, constraint judul, dan lima data awal tersedia pada [backend/schema.sql](backend/schema.sql).

## Endpoint API

| Method | Endpoint | Fungsi | Response sukses |
| --- | --- | --- | --- |
| GET | `/api/diaries?search=kata` | Daftar diary dan pencarian judul/isi | 200 |
| GET | `/api/diaries/:id` | Detail satu diary | 200 |
| POST | `/api/diaries` | Membuat diary | 201 |
| PUT | `/api/diaries/:id` | Memperbarui judul/isi/mood atau `liked` | 200 |
| DELETE | `/api/diaries/:id` | Menghapus diary | 204 |

ID yang tidak tersedia menghasilkan 404. Judul yang tidak valid, tipe `liked` yang salah, atau request PUT kosong menghasilkan 400. Kesalahan database/server menghasilkan 500.

## Hasil pengujian Postman

Postman CLI menjalankan collection dengan satu iterasi. Kelima request selesai tanpa error transport atau script:

| Request | Hasil aktual | Keterangan |
| --- | --- | --- |
| GET Search diaries | 200 OK | Mengembalikan hasil pencarian `hari` |
| POST Create diary | 201 Created | Membuat diary baru |
| PUT Favorite diary | 200 OK | Mengubah `liked` menjadi `true` |
| DELETE Remove diary | 204 No Content | Menghapus diary yang dibuat pada langkah POST |
| POST Invalid short title | 400 Bad Request | Menolak judul `ab` |

Jumlah request: **5**; gagal: **0**. Collection pengujian ada pada [postman/Diary API.postman_collection.json](postman/Diary%20API.postman_collection.json), sedangkan report mentah tersedia dalam [HTML](postman/evidence/diary-api-report.html) dan [JSON](postman/evidence/diary-api-run.json).

## Bukti response

Screenshot di bawah diambil dari report HTML yang dihasilkan Postman CLI setelah request dijalankan pada API dan MySQL lokal.

### GET — pencarian

![Postman GET search, response 200 OK](postman/evidence/get-search.png)

### POST — membuat diary

![Postman POST create, response 201 Created](postman/evidence/post-create.png)

### PUT — menyimpan favorite

![Postman PUT favorite, response 200 OK](postman/evidence/put-favorite.png)

### DELETE — menghapus diary

![Postman DELETE diary, response 204 No Content](postman/evidence/delete-diary.png)

### Validasi backend — judul kurang dari tiga karakter

![Postman invalid title, response 400 Bad Request](postman/evidence/post-title-validation.png)

Screenshot ini memperlihatkan hasil report Postman CLI, bukan tampilan editor request Postman Desktop.

## Kasus error jaringan dan pemulihan

**Gejala:** aplikasi menampilkan pesan tidak dapat terhubung ke server saat pencarian/favorite/edit.

**Penyebab umum:** API berhenti, MySQL tidak aktif, alamat API salah, atau ponsel fisik mencoba memakai `localhost` (yang menunjuk ke ponsel itu sendiri).

**Perbaikan:** pastikan MySQL aktif, jalankan ulang `npm run api`, gunakan IP LAN komputer pada `EXPO_PUBLIC_API_URL` untuk perangkat fisik, pastikan ponsel dan komputer berada di jaringan yang sama, lalu izinkan koneksi ke port 3000 pada firewall dan restart Expo. Request favorite yang gagal tidak mengubah nilai Redux.

## Menjalankan proyek

1. Salin `.env.example` ke `.env`, lalu isi host, user, password, nama database, port, dan `EXPO_PUBLIC_API_URL`.
2. Jalankan `backend/schema.sql` pada MySQL.
3. Jalankan backend: `npm run api`.
4. Jalankan aplikasi: `npx expo start`.
5. Import collection Postman dan jalankan request untuk mengulang pemeriksaan API.

Pemeriksaan kode yang dilakukan: `npx expo lint` dan `npx tsc --noEmit` selesai tanpa error.

## Kesimpulan

Aplikasi diary kini terhubung ke backend MySQL untuk pencarian, edit, favorite, dan hapus. Validasi judul berjalan pada frontend serta backend; favorite dan operasi hapus memiliki status request agar aksi tidak terkirim berulang. Hasil collection Postman menunjukkan response sesuai kontrak endpoint untuk GET, POST, PUT, DELETE, dan penolakan judul tidak valid.
