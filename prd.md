# PRD: Aplikasi LCC Malam Tahun Baru — "Arisan 29 Karakter Luhur" (v3 - Final)

## 1. Ringkasan Produk
Aplikasi web *real-time* untuk Lomba Cerdas Cermat (LCC) bertema **29 Karakter Luhur LDII** dengan konsep **Hybrid (Stage Screen + Host Control + Web Buzzer)**. Tampilan panggung mengadopsi nuansa *Retro Pixel Space Arcade* yang ceria, penuh warna, dan interaktif ala acara TV *Arisan* Trans7.

* **Target Waktu Pengembangan:** 3 hari (Solo Developer).
* **Durasi Acara:** Fleksibel (estimasi 60+ menit, dapat diperpanjang atau dipersingkat kapan saja di panggung).
* **Jumlah Tim & Babak:** **Dinamis (tidak dikunci).** Host dapat mengatur 2 hingga 6 tim, memasukkan/mengubah nama tim secara bebas, serta menentukan judul babak sesuai kebutuhan acara.
* **Bank Soal:** 100 soal terkurasi (`src/data/questions.json`) mencakup 7 pilar (29 Karakter Luhur) dengan sistem **Pilih Paket Acak Berimbang (*Stratified Shuffle*)** dan pelacakan anti-duplikat (`usedQuestionIds`).
* **Arsitektur Layar:** 3 tampilan utama tanpa sistem login (`/stage`, `/host`, `/buzzer`) + 1 halaman navigasi cepat (`/`).
* **Batasan Ruang Lingkup (Out of Scope):**
  * DILARANG membuat halaman Admin CMS CRUD.
  * DILARANG membuat tabel database Supabase/Prisma.
  * DILARANG membuat sistem autentikasi/login user.
  * Tidak ada riwayat statistik jangka panjang (kebutuhan 1 malam).

---

## 2. Format Permainan, Bank 100 Soal & Sistem Pilih Paket

### A. Distribusi Bank 100 Soal (`src/data/questions.json`)
* **Pool Paket Wajib & Jackpot (70 soal):** 55 `pg_text` + 15 `pg_image` (terbagi merata di level `easy`, `medium`, `hard`).
* **Pool Maju Bersama / Host-Only (30 soal):** 15 `tebak_gaya` + 15 `sebut_kata`.

### B. Mekanik "Pilih Paket Bank Soal" (Adil & Tanpa Duplikat)
1. Sebelum giliran tim dimulai, Host mengatur **Jumlah Paket** (misal 4–8 kapsul) dan **Jumlah Soal per Paket** (misal 5 atau 7 soal), lalu menekan **"Acak & Segel Paket"**.
2. Sistem menyusun isi tiap paket menggunakan **Stratified Shuffle** dari soal yang belum pernah dipakai (`usedQuestionIds`) sehingga bobot kesulitan tiap paket **seimbang/identik** (campuran `easy`, `medium`, `hard` + minimal 1 `pg_image` jika tersedia).
3. Host mengaktifkan mode **`pack_select`** di `/stage` → proyektor menampilkan grid kapsul tertutup (`PAKET 1` s/d `PAKET N`).
4. Tim yang mendapat giliran memilih nomor paket secara lisan → Host mengklik paket tersebut → paket terbuka, terkunci milik tim itu (`claimedByTeamId`), dan antrean soal paket langsung siap dijalankan.
5. Sisa soal `hard` yang belum terpakai otomatis menjadi **Pool Jackpot Rebutan**.

### C. 4 Mode Soal Utama

| Mode Soal | Tampil di `/host` | Tampil di `/stage` (Proyektor) | Mekanisme Main |
| :--- | :--- | :--- | :--- |
| **1. Pilihan Ganda Teks (`pg_text`)** | Soal + Opsi **A, B, C** + **Kunci Jawaban (disorot)** + Catatan Hikmah | Kartu soal + 3 kotak pilihan **A, B, C** + Timer | Dijawab **lisan** (giliran paket atau rebutan buzzer). Host klik Benar/Salah & *Reveal Jawaban* agar opsi benar menyala di proyektor. |
| **2. Tebak Gambar + PG (`pg_image`)** | Preview gambar + Soal + Opsi **A, B, C** + **Kunci Jawaban** | Gambar dominan + soal singkat + 3 kotak pilihan **A, B, C** | Sama seperti PG Teks; gambar disimpan lokal di `/public/images/soal/soal-01.webp` s/d `soal-15.webp`. |
| **3. Tebak Gaya (`tebak_gaya`)** *(Host-Only)* | **Kata Rahasia (`secretWord`) + Clue** + Timer | **SOAL DISEMBUNYIKAN.** Tampil banner **"SESI TEBAK GAYA!"**, Timer raksasa, 5 karakter piksel bersorak, & Scoreboard | Perwakilan memperagakan kata dari Host tanpa suara. Host dapat menekan *"Reveal Jawaban"* setelah tertebak/waktu habis. |
| **4. Sebut Kata / Maju Bersama (`sebut_kata`)** *(Host-Only)* | **Instruksi + Huruf Target (`activeLetter`) + `exampleAnswers`** | **SOAL DISEMBUNYIKAN.** Tampil banner **"MAJU BERSAMA!"**, Timer raksasa, & Scoreboard. *(Opsional: Host bisa klik **"Tampilkan Huruf Saja"** agar huruf raksasa muncul di tengah layar)* | Tim maju bersama adu cepat/bergantian. Host langsung memberi poin lewat *Quick Score Grid* di panel Host. |

### D. Aturan Poin, Buzzer & Jackpot (Fleksibel)
* **Poin Standar (Paket Wajib):** Benar `+100 poin`, Salah / Waktu Habis `0 poin` (tanpa lemparan).
* **Mode Rebutan (Web Buzzer):** Dapat diaktifkan Host pada soal mana saja via **"Buka Buzzer"**. Peserta tekan tombol di HP → tim tercepat mengunci tim lain → jawab **lisan** → Host menilai & mengunci jawaban.
* **Kocokan Jackpot (Ala *Arisan*):** Host tekan **"Kocok Jackpot"** untuk memicu animasi 3 kapsul misteri (`+300`, `+400`, `+500`). Benar mendapat penuh poin jackpot; Salah kena penalti **`-100 poin`** dan masuk `lockedOutTeamIds` (Host bisa tekan **"Buka Ulang Buzzer"** untuk tim lain atau **"Tutup Soal"**).

---

## 3. Spesifikasi Fungsional (Rute Utama)

### A. `/stage` — Layar Proyektor (16:9 Full-Screen)
Halaman pasif (*display-only*) bergaya *Retro Pixel Space Arcade* (`DESIGN_SYSTEM.md` & `design-refs/`).
* **Header Papan Skor Dinamis:** Otomatis menyesuaikan **2–6 tim aktif** (Merah, Kuning, Biru, Hijau, Ungu, Oranye) dengan skor besar dan efek *glow* pada tim aktif.
* **6 Mode Tampilan Dinamis (`StageViewMode`):**
  1. `standby`: Judul acara, judul babak aktif, roket piksel, 5 karakter remaja Islami (2 laki-laki, 3 perempuan berhijab), & tombol overlay awal **"Mulai & Aktifkan Audio"**.
  2. `pack_select`: Grid kapsul luar angkasa (`PAKET 1` s/d `PAKET N`) menampilkan status *Tersedia* atau *Dipilih oleh Tim X*.
  3. `question`: Layout 2 kolom (Teks/Gambar + 3 kotak A/B/C + Timer Bar roket). Saat *Reveal*, opsi benar menyala emas/hijau + catatan hikmah singkat.
  4. `host_only`: Menyembunyikan teks soal sepenuhnya. Menampilkan banner sesi (*Tebak Gaya* / *Sebut Kata*), Timer raksasa, 5 karakter bersorak, serta **Huruf Target raksasa** (jika toggle aktif).
  5. `jackpot`: Animasi kocokan 3 kapsul (`+300`, `+400`, `+500`) selama ~2.5 detik + *drumroll*.
  6. `podium`: Juara 1, 2, 3 + 5 karakter selebrasi + *confetti*.
* **Overlay Buzzer Terkunci:** Banner dramatis memenuhi layar saat tim tercepat menekan bel.
* **Audio Engine Terpusat:** Seluruh SFX (`buzz`, `correct`, `wrong`, `drumroll`, `tick`, `fanfare`, `applause`) hanya diputar di `/stage` dengan *fallback* Web Audio API synthesizer.

### B. `/host` — Panel Kendali Host (Mobile & Tablet Friendly)
Pemegang **Single Source of Truth** (`localStorage` + auto-reply `REQUEST_SYNC`). Terbagi menjadi **2 Tab Utama**:
* **Tab 1 — Setup Pertandingan (`HostSetupTab`):**
  * Input judul babak bebas & PIN 4 digit (default `2027`).
  * Manajemen **2–6 tim dinamis** (tambah, hapus, edit nama, warna otomatis, reset skor saja).
  * **Generator Kapsul Paket:** Input jumlah paket & soal per paket → tombol **"Acak & Segel Paket"** (*Stratified Shuffle*) + info sisa soal belum terpakai + tombol reset `usedQuestionIds`.
* **Tab 2 — Kendali Live (`HostLiveTab`):**
  * **Pilih Paket & Mode Cepat:** Tombol tampilkan layar `pack_select` ke proyektor, klik paket untuk klaim ke tim aktif, atau tombol **"Tarik Soal Acak"** untuk Jackpot (`hard`), `tebak_gaya`, dan `sebut_kata`.
  * **Kotak Rahasia Host:** Kunci jawaban A/B/C, `secretWord` + `clue`, `activeLetter` + `exampleAnswers`, dan `note` hanya tampil di `/host`.
  * **Kontrol Layar & Timer:** Tombol *"Tampilkan ke Proyektor"*, toggle *"Tampilkan Huruf Saja"*, *"Reveal Jawaban"*, dan Timer (`Start`, `Pause`, `Reset`, preset `20s / 45s / 60s`).
  * **Kontrol Buzzer & Jackpot:** *"Kocok Jackpot"*, *"Buka Buzzer"*, *"Buka Ulang Buzzer"*, dan **Fallback Manual** (pilih tim penjawab manual jika HP peserta bermasalah).
  * **Quick Score Grid:** Grid kartu tim dengan tombol langsung `-100`, `+50`, `+100` (sangat cepat untuk Sesi Maju Bersama).
  * **Jaring Pengaman & Soundboard:** `Undo`, `Paksa Sync`, `Podium`, dan SFX cepat (`Drumroll`, `Applause`, `Tetot`).

### C. `/buzzer` — Layar HP Peserta (1 HP per Tim)
* **Onboarding Instan:** Input PIN 4 digit → Pilih Tim dari daftar tim dinamis yang aktif di `/host`.
* **Tombol Buzzer Raksasa (≥ 70% tinggi layar):** 5 status visual (*Menunggu*, *SIAP PENCET*, *KAMU TERCEPAT* + `navigator.vibrate`, *Kalah Cepat*, *Diskualifikasi Soal Ini*) + anti *double-tap* + **Screen Wake Lock API**.

### D. `/` — Halaman Navigasi Cepat
3 tombol besar menuju `/stage`, `/host`, dan `/buzzer`.

---

## 4. Arsitektur Teknis & Skema Data

* **Stack:** Next.js (App Router) + TypeScript + Tailwind CSS + `lucide-react` + `canvas-confetti` + `@supabase/supabase-js`.
* **Realtime:** Supabase Realtime Broadcast pada 1 channel (`lcc-arisan-room`) dengan 6 event: `STATE_SYNC`, `REQUEST_SYNC`, `BUZZER_ARM`, `BUZZER_PRESS`, `TRIGGER_JACKPOT_SPIN`, `PLAY_SFX`.
* **Skema `Question` (`src/data/questions.json`):** Mendukung `id`, `mode`, `pillar`, `character`, `difficulty`, `hideOnStage`, `prompt`, `imageUrl?`, `options?` (`A/B/C`), `correctOption?`, `secretWord?`, `clue?`, `activeLetter?`, `exampleAnswers?`, `answer`, `note`, `timerSeconds`.