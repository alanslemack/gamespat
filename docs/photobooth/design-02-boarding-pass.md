# DESIGN 02 — BOARDING PASS: SUKSES DUNIA-AKHIRAT

**ID Desain:** `design-02`  
**Jumlah Pose:** 4 Pose (`Pose 1–4`)  
**Kanvas Base:** `1080 × 1920 px` (Render Final 2× Retina: `2160 × 3840 px`, rasio 9:16)  
**Varian Tata Letak (Toggle di Carousel):**
- **Varian 2A:** `Single Pass Grid 2×2` (1 boarding pass besar dengan grid foto 2×2)
- **Varian 2B:** `Twin Strip 2×4` (2 strip boarding pass berdampingan dengan 4 pose vertikal per strip)

---

## 1. Palet Warna Karakter Luhur

| Token | Hex | Penggunaan |
| :--- | :--- | :--- |
| Deep Pine Emerald | `#0E4738` | Header maskapai, pita destinasi, aksen garis boarding pass |
| Warm Alabaster Paper | `#FAF7F2` | Latar kertas tiket boarding pass |
| Burnished Ochre Gold | `#C78A28` | Ikon pesawat, garis sobekan (*perforation*), aksen kelas & kode |
| Deep Charcoal Ink | `#18201D` | Teks utama tiket, barcode, data penumpang |

---

## 2. Data Paten Wajib pada Tiket

| Field | Nilai Paten |
| :--- | :--- |
| **Maskapai** | `GENERUSTASIK AIR ✈` |
| **Rute Raksasa** | `2026 ✈ 2027` |
| **PASSENGER** | `GENERUS LDII` |
| **FLIGHT** | `KL-29` |
| **GATE** | `5BAB` |
| **CLASS** | `PROFESIONAL RELIGIUS` |
| **REMARKS** | `PUTUNE MBAH MAN` |
| **AGENCY** | `GENMATEKID` |
| **Label Vertikal Kiri** | `AMALSHOLIH RIANG GEMBIRA —` |
| **Footer** | `DESTINATION: SUKSES DUNIA-AKHIRAT` |
| **Kredit Bawah** | `BY GENMATEK STUDIO X ALAMSLEBEWW` |
| **QR Code** | `https://www.instagram.com/generustasik?hvrq=MWsyaDdpa2E5dHk5Nw==` |

---

## 3. Struktur 2 Varian Tata Letak

### Varian 2A — Single Pass Grid 2×2 *(Default)*
- **Header Emerald (`#0E4738`):** Maskapai `GENERUSTASIK AIR ✈` di kiri, `BOARDING PASS` di kanan.
- **Rute Raksasa:** `2026 ✈ 2027` di atas garis tipis *ochre gold*.
- **Margin Vertikal Kiri:** Label rotasi -90° **`AMALSHOLIH RIANG GEMBIRA —`**.
- **Area Foto Tengah:** Grid **2 kolom × 2 baris** (`Pose 1–4`) berbingkai tipis rapi.
- **Garis Sobekan Tiket:** Garis putus-putus dengan coakan setengah lingkaran di kiri & kanan.
- **Blok Metadata Tiket (2–3 kolom):**
  - `PASSENGER: GENERUS LDII` | `FLIGHT: KL-29` | `GATE: 5BAB`
  - `CLASS: PROFESIONAL RELIGIUS` | `REMARKS: PUTUNE MBAH MAN` | `AGENCY: GENMATEKID`
- **Footer & Barcode/QR:**
  - Barcode horizontal + barcode vertikal di sisi kanan sobekan.
  - QR Code tajam mengarah ke `https://www.instagram.com/generustasik?hvrq=MWsyaDdpa2E5dHk5Nw==`.
  - Pita bawah Emerald: **`DESTINATION: SUKSES DUNIA-AKHIRAT`** + kredit **`BY GENMATEK STUDIO X ALAMSLEBEWW`**.

### Varian 2B — Twin Strip 2×4
- 2 kolom tiket boarding pass vertikal identik berdampingan (masing-masing `~490 px` lebar), memuat:
  - Header mini `GENERUSTASIK AIR ✈` + `2026 ✈ 2027`
  - 4 foto vertikal tersusun ke bawah
  - Ringkasan metadata paten (`GENERUS LDII`, `KL-29`, `5BAB`, `PROFESIONAL RELIGIUS`, `PUTUNE MBAH MAN`, `GENMATEKID`) + label tepi `AMALSHOLIH RIANG GEMBIRA —`
  - Barcode + QR Code Instagram + footer `DESTINATION: SUKSES DUNIA-AKHIRAT` & `BY GENMATEK STUDIO X ALAMSLEBEWW`.

---

## 4. Checklist 5 Kata Kunci & Kredit Wajib
- [x] `Generustasik` (`GENERUSTASIK AIR ✈`)
- [x] `Genmatekid` (`AGENCY: GENMATEKID`)
- [x] `ProfesionalReligius` (`CLASS: PROFESIONAL RELIGIUS`)
- [x] `putune Mbah man` (`REMARKS: PUTUNE MBAH MAN`)
- [x] `Amalsholih riang gembira` (`AMALSHOLIH RIANG GEMBIRA —`)
- [x] Kredit: `BY GENMATEK STUDIO X ALAMSLEBEWW`
- [x] QR Code: `https://www.instagram.com/generustasik?hvrq=MWsyaDdpa2E5dHk5Nw==`
