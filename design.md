# DESIGN SYSTEM: "Arisan 29 Karakter Luhur" (Pixel Space Edition)

Dokumen ini menjadi panduan visual utama bagi developer / AI agent (Antigravity) dalam membangun antarmuka `/stage`, `/host`, `/buzzer`, dan `/` berdasarkan `PRD.md`.

**Konsep Visual:** *Retro Pixel Space Arcade* × *Neo-Brutalist Quiz Show*.
Menggabungkan latar belakang luar angkasa biru-indigo bermotif piksel/grid, bingkai kartu putih tegas bergaris tepi hitam pekat (*hard black outline*), bayangan solid tanpa blur (*hard offset shadow*), dan warna tim yang menyala agar terbaca jelas di proyektor maupun layar HP.

---

## 1. Palet Warna (Color Tokens)

### A. Latar Belakang Luar Angkasa (Space Canvas)
Digunakan sebagai latar utama di `/stage` dan `/buzzer` dengan pola kotak piksel (*pixel checkerboard / grid*) yang halus.

| Token | Hex | Penggunaan |
| :--- | :--- | :--- |
| `space-deep` | `#253185` | Warna dasar kanvas luar angkasa |
| `space-grid` | `#3140A3` | Kotak grid/checkerboard halus di latar belakang |
| `space-glow` | `#4A5BD1` | Aksen sorotan radial di tengah layar proyektor |
| `nebula-purple` | `#9B72F2` | Aksen dekoratif (bintang, hati/nyawa, frame luar) |

### B. Permukaan UI & Garis Tepi (Neo-Brutalist Arcade)
Diambil langsung dari gaya kartu dialog dan tombol pada referensi.

| Token | Hex | Penggunaan |
| :--- | :--- | :--- |
| `surface-card` | `#FFFFFF` | Latar kartu soal, tombol utama, dan badge jawaban |
| `surface-bevel` | `#BFDBFE` | Garis kilap/bevel bagian bawah & kanan dalam kartu putih |
| `ink-black` | `#090D16` | Garis tepi tebal (`border-4`), teks utama di atas putih, dan *hard shadow* |
| `muted-slate` | `#64748B` | Status buzzer terkunci / non-aktif |

### C. Warna 4 Tim (High-Contrast Arisan × Space)
Dipilih agar kontras maksimal di atas latar `space-deep` (`#253185`).

| Tim | Warna Utama (`bg`) | Aksen Gelap (`shadow/border`) | Teks di atas warna |
| :--- | :--- | :--- | :--- |
| **Tim 1 (Merah / Meteor)** | `#FF4D6D` | `#9F1239` | `#FFFFFF` |
| **Tim 2 (Kuning / Solar)** | `#FFD166` | `#B45309` | `#090D16` |
| **Tim 3 (Biru / Nebula)** | `#38BDF8` | `#0369A1` | `#090D16` |
| **Tim 4 (Hijau / Alien)** | `#34D399` | `#047857` | `#090D16` |

### D. Warna Status & Umpan Balik
* **Benar / Menang:** `#22C55E` (Hijau terang) + `#FEF08A` (Bintang emas)
* **Salah / Penalti (-100):** `#EF4444` (Merah terang) + aksen *shake*
* **Jackpot / Poin Spesial:** `#FACC15` (Emas arcade) & `#C084FC` (Ungu lavender)

---

## 2. Tipografi (Google Fonts via `next/font/google`)

Kombinasi font piksel untuk nuansa game retro dan font monospace/geometris yang sangat mudah dibaca dari barisan belakang ruangan.

1. **Display / Judul / Skor / Banner:** `Press Start 2P` (atau `Silkscreen`)
   * Digunakan untuk: Judul *"ARISAN 29 KARAKTER LUHUR"*, angka skor, label `"QUESTION 1/7"`, `"JACKPOT!"`, `"TERCEPAT!"`, dan `"CONGRATS!"`.
   * *Style wajib:* Huruf kapital (`uppercase`), diberi bayangan teks keras (`drop-shadow-[4px_4px_0px_#090D16]`).
2. **Teks Soal & Catatan:** `Space Mono` (Bold `700`) atau `Chakra Petch` (Bold `700`)
   * Digunakan untuk: Isi pertanyaan di `/stage` agar tetap terasa *sci-fi/arcade* namun **jauh lebih cepat dibaca** dibanding font 8-bit penuh.
   * **Ukuran minimal di `/stage`:** `36px` – `44px` (`text-4xl` hingga `text-5xl`), `leading-snug`.
3. **UI Kontrol `/host`:** `Plus Jakarta Sans` atau `Inter`
   * Khusus halaman `/host`, utamakan keterbacaan cepat dan kepadatan informasi di layar HP/tablet.

---

## 3. Ciri Khas Gaya Visual (Signature Styling)

Terapkan utilitas Tailwind berikut secara konsisten di seluruh komponen:

* **Garis Tepi Tebal (Crisp Ink Border):**
  `border-[3px] md:border-4 border-[#090D16]`
* **Bayangan Solid Tanpa Blur (Hard Offset Shadow):**
  * Kartu besar: `shadow-[6px_6px_0px_#090D16]`
  * Tombol: `shadow-[4px_4px_0px_#090D16]`
  * Efek tekan tombol: `active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-transform`
* **Bevel Kilap Dalam Kartu (Inner Highlight):**
  Tambahkan aksen garis miring/bingkai dalam berwarna `#BFDBFE` (`border-b-4 border-r-4 border-[#BFDBFE]`) di dalam kartu putih untuk meniru efek 3D retro seperti kotak pertanyaan pada referensi.
* **Pola Latar Belakang Piksel (CSS Background):**
  Gunakan CSS `linear-gradient` / `conic-gradient` ringan untuk membuat pola *checkerboard* piksel (`32px × 32px`) antara `#253185` dan `#3140A3`, ditambah dekorasi bintang piksel putih (`+` / kotak kecil) yang berkedip pelan.

---

## 4. Panduan Komponen per Halaman

### A. `/stage` — Layar Proyektor (16:9 Full-Screen)
* **Header Scoreboard:**
  * 3 atau 4 kartu tim sejajar di bagian atas.
  * Masing-masing kartu memakai warna tim, border hitam `4px`, hard shadow, nama tim di atas, dan angka skor besar memakai font `Press Start 2P`.
  * **Indikator Giliran (Babak Wajib):** Kartu tim aktif membesar (`scale-105`), muncul ikon pesawat piksel / panah kuning berkedip di atasnya, dan cincin cahaya putih (`ring-4 ring-white`).
* **Kartu Soal Teks (Gaya Dialog Game):**
  * Meniru kotak *"QUESTION 1/10 | PIXEL QUIZ"* di referensi: memiliki *tab* judul kecil di sudut kiri atas (misal: `SOAL 3/7 • WAJIB` atau `⚡ JACKPOT +400`).
  * Latar putih bersih, teks hitam pekat (`#090D16`) ukuran `36px–44px`.
  * **Timer Bar:** Bar progres kotak bergaya *health bar* arcade di bawah/atas kartu yang berubah warna dari Hijau → Kuning → Merah berkedip di 5 detik terakhir.
* **Kartu Tebak Gambar:**
  * Bingkai gambar bergaya monitor/jendela pesawat ruang angkasa (`border-4 border-[#090D16] bg-white p-2 shadow-[6px_6px_0px_#090D16]`).
  * Gambar mengisi **60–70% tinggi layar** (`object-contain`), dengan kotak pertanyaan ringkas tepat di bawahnya.
* **Mode Kocokan Jackpot (Arisan × Arcade):**
  * Menampilkan **3 Kapsul / Kotak Misteri Luar Angkasa** besar (`300`, `400`, `500`) yang menyala bergantian cepat (efek *slot/roulette*) selama ~2.5 detik sebelum berhenti pada angka pemenang dengan ledakan bintang piksel.
* **Overlay Buzzer Terkunci (Terinspirasi Layar "INVASION!"):**
  * Overlay gelap transparan + sorotan sinar (*tractor beam*) dari atas.
  * Teks besar `Press Start 2P` di tengah: **"TIM MERAH TERCEPAT!"** dalam banner warna tim tersebut.
* **Mode Podium (Terinspirasi Layar "CONGRATS!"):**
  * Judul besar **"CONGRATS!"** dengan 3 podium bertingkat (Juara 1, 2, 3), ikon bintang/planet piksel, dan animasi *confetti*.

### B. `/buzzer` — Layar HP Peserta (Mobile-First)
* **Layar Masuk (PIN & Pilih Tim):**
  * Latar `space-deep` dengan pola piksel, kartu putih di tengah untuk input PIN 4 digit, lalu pilihan tombol tim berwarna besar.
* **Tombol Buzzer Raksasa (≥ 70% tinggi layar):**
  * Berbentuk tombol arcade raksasa dengan border hitam tebal (`border-4 border-[#090D16]`) dan bibir bawah tebal (`border-b-[12px]`) yang terasa "amblas" saat ditekan.
  * **5 Visual State:**
    1. *Menunggu:* Abu-abu (`#475569`), teks `"TUNGGU ABA-ABA HOST..."`.
    2. *SIAP PENCET:* Warna tim menyala terang + animasi *pulse* halus, teks `"TEKAN SEKARANG!"`.
    3. *TERCEPAT:* Emas (`#FACC15`) + teks hitam `"KAMU TERCEPAT!"` + ikon bintang.
    4. *Kalah Cepat:* Merah gelap (`#7F1D1D`), teks `"TERKUNCI OLEH TIM [X]"`.
    5. *Diskualifikasi (Salah):* Hitam/gelap (`#1E293B`), teks `"TERKUNCI — TUNGGU SOAL BERIKUTNYA"`.

### C. `/host` — Panel Kendali Host (Utilitas Cepat)
* Tetap memakai palet warna tim dan aksen `ink-black` agar konsisten, **namun tanpa animasi berat atau dekorasi piksel berlebihan**.
* Latar gelap bersih (`#0F172A`) dengan kartu kontrol putih/abu gelap yang kontras.
* Tombol aksi kritis dibuat besar (minimal tinggi `48px`) agar nyaman ditekan satu tangan:
  * **Benar:** Hijau solid (`#22C55E`)
  * **Salah:** Merah solid (`#EF4444`)
  * **Kocok Jackpot:** Ungu/Emas (`#9B72F2` / `#FACC15`)
  * **Buka Buzzer:** Biru terang (`#38BDF8`)

---

## 5. Aturan Aset Dekoratif (Hemat Waktu 3 Hari)
* **Tidak perlu menggambar banyak sprite rumit:** Cukup gunakan **SVG piksel ringan** (bintang `+`, pesawat sederhana, planet, hati/nyawa) dan ikon dari `lucide-react` dengan `strokeWidth={2.5}` agar menyatu dengan garis tepi tebal.
* Semua animasi (bintang berkedip, pesawat melayang pelan, kocokan jackpot, *shake* saat salah) cukup menggunakan **CSS Keyframes / Tailwind `animate-*`** agar performa tetap 60fps di laptop proyektor standar.