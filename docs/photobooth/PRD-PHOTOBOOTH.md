# PRD: Modul Photobooth — Pengajian Malam Tahun Baru

**Kredit Resmi:** `BY GENMATEK STUDIO X ALAMSLEBEWW`  
**Audiens:** Umum / Peserta Pengajian Malam Tahun Baru  
**Target Kualitas Render:** `2160 × 3840 px` (2× Retina dari base `1080 × 1920 px`, rasio 9:16 siap IG Story & WA Status)

---

## 1. Aturan Global & Identitas Modul

1. **Bebas Istilah Kompetisi:** Dilarang mencantumkan kata *"Games"*, *"LCC"*, atau *"Arisan"* di seluruh teks UI maupun desain frame.
2. **5 Kata Kunci Wajib (Paten di seluruh 5 desain frame):**
   - `Generustasik`
   - `Genmatekid`
   - `ProfesionalReligius`
   - `putune Mbah man`
   - `Amalsholih riang gembira`
3. **Kredit Resmi Wajib:** `BY GENMATEK STUDIO X ALAMSLEBEWW`
4. **Link QR Code Resmi (Desain 1 & Desain 2):**
   `https://www.instagram.com/generustasik?hvrq=MWsyaDdpa2E5dHk5Nw==`

---

## 2. Akses, Rute & Gaya Antarmuka

| Rute | Pengguna | Akses | Gaya Visual |
| :--- | :--- | :--- | :--- |
| **`/photobooth`** | Peserta Umum | Terbuka via QR khusus (tanpa PIN, tanpa login) | **Retro Pixel Photo Machine** — dasar gelap `#13152A` dengan *subtle pixel grid*, bingkai *viewfinder* mesin photobooth, tombol *chunky pixel* ramah satu jempol (*mobile-first* `100dvh`). |
| **`/photobooth/arsip`** | Panitia / Operator | Terkunci PIN Operator (`NEXT_PUBLIC_HOST_PIN`) | Panel arsip ringkas ber-PIN. **Hanya menampilkan & mengunduh hasil akhir frame pilihan pengguna** (BUKAN 7 foto mentah). |

---

## 3. Alur Pengguna (*Shoot-First Mobile Flow*)

### Langkah 1 — Jepret Foto (Kamera Langsung Aktif)
Begitu `/photobooth` dibuka, pengguna langsung masuk ke layar kamera siap jepret:
- **Kontrol Kamera:**
  - Switch **Kamera Depan / Belakang** (`facingMode: 'user' | 'environment'`).
  - Toggle **Timer:** `3s` / `5s` / `10s`.
  - Toggle **Flash Layar:** Layar berkedip putih terang sesaat sebelum jepret untuk membantu pencahayaan malam hari.
  - Toggle **Lensa Fisheye (Cembung 0.5x):** Efek distorsi cembung *wide-angle* langsung pada pratinjau dan jepretan.
- **5 Filter Warna Live:**
  1. `Clean Glow` *(default)* — cerah alami dengan *skin-tone* bersih
  2. `Digicam 2000s` — kontras tajam & warna dingin nostalgia kamera saku
  3. `Warm Disposable` — hangat kecokelatan ala kamera film sekali pakai
  4. `Flash Night Dreamy` — sorot cahaya malam lembut & *halation* halus
  5. `B&W Classic` — monokrom kontras tinggi yang bersih
- **Manajemen Jepretan:**
  - Maksimal **7 jepretan** per sesi.
  - Strip mini di bagian bawah layar menampilkan thumbnail jepretan dengan tombol **Ulangi Pose (*Retake*)** per slot foto.
  - Minimal **3 foto** sudah cukup untuk mengaktifkan tombol **"Pilih Frame →"**.

### Langkah 2 — Live Preview & Pilih Frame
- **Tab Kategori & Carousel 11 Desain:** Tersedia 3 tab kategori di atas carousel (`Semua (11)`, `Umum 2027`, `Siap Halal '27`):
  - **Umum 2027 (Desain 01–08):**
    - `design-01`: Hello 2027 (Filmstrip × Social Feed — 4 pose)
    - `design-02`: Boarding Pass: Sukses Dunia-Akhir (4 pose + toggle `Grid 2×2` vs `Twin Strip`)
    - `design-03`: It's Time To Wake Up Again! (Street Zine & Doodle Islami — 3 pose)
    - `design-04`: Rise & Up (Dark Y2K Scrapbook Collage — 6 pose)
    - `design-05`: Generustasik Retro Warp (Twin Strip — 3 pose + toggle warna `Vintage Maroon` vs `Noble Emerald` + Auto-Fisheye)
    - `design-06`: Halftone Pop & Kaligrafi Arab (`جِيْنِيْرُوْس ٢٧` — 3 pose asimetris)
    - `design-07`: Cinema Ticket Pengajian Akhir Tahun 2026 (4 pose twin strip)
    - `design-08`: Coquette Pastel (`HELLO 2027` — 3 pose twin strip)
  - **Siap Halal '27 (Desain 09–11, dilengkapi toggle `Imam-mu` | `Istri Sholehah` | `Siap Nikah`):**
    - `design-09`: Comic Halal Mission 2027 (1 pose hero)
    - `design-10`: Race to Halal '27 (3 pose 2 strip kontras)
    - `design-11`: Grunge From Single to Sah! (3 pose 2 strip merah-hitam)
- **Zoom In/Out & Geser Posisi Foto Per Slot:** Pengguna dapat menekan `🔍 Atur Posisi / Zoom` untuk drag 1 jari, pinch-to-zoom 2 jari, atau slider `0.85×–2.5×` per slot foto langsung di preview (identik 100% saat ekspor HD `2160 × 3840 px`).
- **Pose Picker:** Di bawah preview tersedia pemilih/pengurut **1, 3, 4, atau 6 pose terbaik** dari hingga 7 jepretan yang sudah diambil.

### Langkah 3 — Simpan HD & Upload Arsip Otomatis
- Render kanvas final beresolusi **2× Retina (`2160 × 3840 px`, rasio 9:16)** sebagai JPEG berkualitas tinggi.
- Tombol aksi utama:
  - **"Simpan ke Galeri HP"** (trigger unduhan langsung; sertakan deteksi *in-app browser* seperti IG/WA/TikTok WebView dengan instruksi buka di Chrome/Safari jika download diblokir).
  - **"Bagikan"** (*Web Share API* `navigator.share({ files })` bila didukung perangkat).
- **Arsip Belakang Layar:** Hasil akhir frame (hanya 1 file final, BUKAN 7 foto mentah) diunggah diam-diam ke **Supabase Storage** (bucket privat `photobooth-arsip`) melalui `/api/photobooth/upload`. Kegagalan upload tidak boleh menghambat pengguna menyimpan fotonya.

### Modal Akhir — Traktir Coffee Bil Ma'ruf
- Muncul ramah **1–2 detik setelah** pengguna menyimpan foto (tidak pernah mengunci atau memblokir unduhan foto).
- **Teks Ajakan:**
  *"Traktir coffee developer? Boleh bil ma'ruf yaa — sukarela & nominal bebas"*
- **Informasi Pembayaran:**
  - Nomor ShopeePay & Nama Pemilik (dibaca dari `NEXT_PUBLIC_SHOPEEPAY_NUMBER` & `NEXT_PUBLIC_SHOPEEPAY_NAME`).
  - Tombol **"Salin Nomor"** + tombol **"Buka ShopeePay"**.
  - Slot opsional gambar QR (`public/images/qris-coffee.png`) jika file tersedia.
- **Konfirmasi & Navigasi Lanjut:**
  - Saat tombol **`Sudah Traktir ☕`** ditekan, tampilkan pesan terima kasih persis:
    > **"Alhamdulillah jazakumullohu khairah atas traktiran nyaa, iam happy for yu."**
  - Sertakan tombol santai **"Coba Frame Lain"** (kembali ke Langkah 2 tanpa foto ulang) dan **"Foto Lagi"** (mulai sesi baru).

---

## 4. Standar Kualitas Resolusi Kamera HP

1. **Constraint Kamera:**
   - Minta `video: { width: { ideal: 1920, max: 3840 }, height: { ideal: 1080, max: 2160 }, facingMode }` dengan *graceful fallback* jika perangkat hanya mendukung resolusi lebih rendah.
2. **Capture Asli & Anti-Gepeng:**
   - Jepret langsung dari dimensi `video.videoWidth × video.videoHeight` asli (bukan ukuran elemen DOM).
   - Terapkan *center-crop* proporsional sesuai rasio slot frame tujuan agar wajah tidak pernah gepeng atau terdistorsi.
3. **Jalur Ganda (Performa & Memori Safari iOS):**
   - **Pratinjau Live:** Ringan 60fps di layar.
   - **Render Final:** Offscreen canvas `2160 × 3840 px` (aman dari batas memori kanvas Safari iOS), lalu langsung dibersihkan setelah ekspor JPEG selesai.
4. **Manajemen Blob Sementara:**
   - Simpan maksimal 7 jepretan sebagai JPEG `Blob` + `URL.createObjectURL(blob)`.
   - Wajib memanggil `URL.revokeObjectURL(oldUrl)` setiap kali foto di-retake atau sesi direset agar bebas *memory leak*.

---

## 5. Arsitektur Penyimpanan Supabase Storage (Privat & 100% Gratis Tanpa Kartu)

Memanfaatkan project Supabase yang sudah ada tanpa perlu menginstal AWS S3 SDK tambahan (cukup menggunakan `@supabase/supabase-js`).

- **Nama Bucket:** `photobooth-arsip` (**Private Bucket**, tidak dibuka untuk publik).
- **Autentikasi Server:** Memakai `NEXT_PUBLIC_SUPABASE_URL` (yang sudah ada) + `SUPABASE_SERVICE_ROLE_KEY` (*server-side only*, wajib non-public).
- **Optimasi Kuota 1 GB:** Hasil akhir yang diunggah ke arsip hanyalah **1 file JPEG final pilihan pengguna** (bukan 7 foto mentah) dengan kualitas **`0.86–0.90`** (target ukuran **500–800 KB** per lembar, muat **±1.500–2.000 foto**), disimpan dengan path:
  `frames/YYYY-MM-DD/<timestamp>-<templateId>.jpg`

### Environment Variables Baru yang Dibutuhkan
| Variabel | Sifat | Kegunaan |
| :--- | :--- | :--- |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only (Wajib Non-Public) | Akses admin server ke bucket privat `photobooth-arsip` |
| `NEXT_PUBLIC_SHOPEEPAY_NUMBER` | Public | Nomor ShopeePay untuk modal Traktir Coffee |
| `NEXT_PUBLIC_SHOPEEPAY_NAME` | Public | Nama pemilik akun ShopeePay |

*(Memanfaatkan `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_HOST_PIN` yang sudah tersedia di proyek).*

### Kontrak API Route & `/photobooth/arsip`
1. **`POST /api/photobooth/upload`**
   - Menerima `multipart/form-data` berisi 1 file JPEG final dan `templateId` (`design-01` s/d `design-05`).
   - Validasi tipe MIME (`image/jpeg`) dan batas ukuran maksimal **4 MB**.
   - Mengunggah ke bucket privat `photobooth-arsip` memakai `SUPABASE_SERVICE_ROLE_KEY` pada path `frames/YYYY-MM-DD/<timestamp>-<templateId>.jpg`.
2. **`GET /api/photobooth/archive`**
   - Wajib memverifikasi PIN Operator (`NEXT_PUBLIC_HOST_PIN`).
   - Mengembalikan daftar file di prefix `frames/` beserta ***signed URL* sementara (berlaku 1 jam)** agar foto hanya bisa dilihat dan diunduh oleh panitia di `/photobooth/arsip`.
3. **`DELETE /api/photobooth/archive`**
   - Wajib memverifikasi PIN Operator (`NEXT_PUBLIC_HOST_PIN`).
   - Menyediakan aksi hapus foto (per item maupun bersihkan massal setelah panitia selesai mengunduh arsip) agar kuota 1 GB selalu lega untuk acara berikutnya.
