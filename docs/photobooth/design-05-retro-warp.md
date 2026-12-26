# DESIGN 05 — GENERUSTASIK RETRO WARP (TWIN STRIP + AUTO FISHEYE)

**ID Desain:** `design-05`  
**Jumlah Pose:** 3 Pose Kembar (2 strip vertikal identik berdampingan)  
**Kanvas Base:** `1080 × 1920 px` (Render Final 2× Retina: `2160 × 3840 px`, rasio 9:16)  
**Perilaku Khusus:** **Lensa Fisheye (Cembung 0.5x) otomatis ON** saat pengguna menggeser carousel ke Desain 5.

---

## 1. Dua Varian Warna (Mini Swatch Toggle di Carousel)

| Varian | Warna Primer (Checkerboard) | Warna Sekunder (Kertas/Teks) | Keterangan |
| :--- | :--- | :--- | :--- |
| **Varian 5A — Vintage Maroon** *(Default)* | `#9B2C2C` | `#EFE8DA` | Nuansa retro hangat ala cetakan photobooth analog |
| **Varian 5B — Noble Emerald** | `#0F523E` | `#F2EDE1` | Nuansa hijau zamrud elegan |

---

## 2. Aturan Perilaku Auto-Fisheye (Anti-Double Distortion)

1. Saat pengguna menggeser carousel ke `design-05`, toggle **Lensa Fisheye (Cembung 0.5x)** otomatis aktif pada pratinjau & render final.
2. Pengguna tetap dapat mematikan atau menyalakan ulang toggle Fisheye secara manual.
3. **Anti-Double Distortion:** Jika foto sudah dijepret menggunakan mode Fisheye sejak Langkah 1, sistem **DILARANG** menerapkan distorsi fisheye kedua kalinya di Desain 5.

---

## 3. Tata Letak & Teks Paten Bersih

- **Latar Belakang:** Pola *warped checkerboard* melengkung dengan tekstur *analog print grain* halus.
- **2 Strip Identik Berdampingan:**
  - **Pita Atas:** **`AMALSHOLIH RIANG GEMBIRA • 2027`**
  - **3 Slot Foto per Strip:** Sudut bingkai membulat **`28 px`** (pada base `1080 × 1920 px`), menampilkan Pose 1, Pose 2, dan Pose 3.
  - **Stamp Mikro pada Foto 3:** **`PUTUNE MBAH MAN`**
  - **Wordmark Ikonik Besar Bawah:** **`GENERUSTASIK`**
  - **Tag Mikro:** **`#ProfesionalReligius • #Genmatekid`**
  - **Kredit Bawah:** **`BY GENMATEK STUDIO X ALAMSLEBEWW`**

---

## 4. Checklist 5 Kata Kunci & Kredit Wajib
- [x] `Generustasik` (`GENERUSTASIK`)
- [x] `Genmatekid` (`#Genmatekid`)
- [x] `ProfesionalReligius` (`#ProfesionalReligius`)
- [x] `putune Mbah man` (`PUTUNE MBAH MAN`)
- [x] `Amalsholih riang gembira` (`AMALSHOLIH RIANG GEMBIRA • 2027`)
- [x] Kredit: `BY GENMATEK STUDIO X ALAMSLEBEWW`
