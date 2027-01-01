> ⬅️ [Atlas Kota & Minigame](./04-dunia-kota-dan-minigame.md) | 🏠 [Daftar Isi Utama](./README.md)

# 🎨 05 — Visual, Audio, Arsitektur Teknis & Roadmap

Dokumen ini merangkum panduan gaya visual (*Art Direction*), desain audio (termasuk **Cozy Lo-Fi BGM Prosedural v0.7**), arsitektur kode TypeScript, mekanisme *build & save/load*, serta peta jalan menuju **v1.0 Production**.

---

## 1. Art Direction & Panduan UI (*Cozy Storybook*)

Visual game mengusung estetika **buku cerita ilustrasi hangat bergaya Jepang (*cozy hand-drawn storybook*)** dengan garis tepi tinta cokelat tua (`#4a2e20`), warna kertas krem hangat, dan bayangan solid bergaya kartu kertas yang taktil.

### 1.1 Palet Warna Utama (`src/styles/main.css`)

| Token CSS | Kode Hex | Peran Visual |
| :--- | :--- | :--- |
| `--bg-warm` | `#e2b993` | Latar luar kanvas hangat (*warm kraft backdrop*) |
| `--paper` | `#fffdf6` | Permukaan kartu modal, dialog, dan panel kertas utama |
| `--paper-warm` | `#fff2dc` | Permukaan kartu sekunder, catatan harian, dan panel hangat |
| `--paper-edge` | `#e9d1af` | Garis pemisah lembut dan pinggiran kertas |
| `--ink` | `#4a2e20` | Warna teks utama & *outline* gaya tinta gambar tangan |
| `--ink-soft` | `#7b533b` | Teks sekunder, subjudul, dan keterangan romaji |
| `--shadow-ink` | `#5a311e` | Bayangan solid tombol 3D (*tactile button press*) |
| `--amber` / `--amber-hover` | `#ffbe52` / `#ffca6f` | Tombol aksi utama (*Primary CTA*), stiker diskon `割引`, & aksen Yen |
| `--sage` / `--sage-soft` | `#2f6f57` / `#dff0dc` | Indikator sukses, status belajar bahasa, & aksen alam |
| `--teal` | `#1d7a78` | Aksen interaktif sekunder, stasiun, & kartu IC |
| `--coral` | `#c95843` | Peringatan, status rendah, batas waktu kasir, & kesehatan |
| `--wood` / `--wood-dark` | `#c59668` / `#9c6e45` | Bingkai papan tugas, furnitur kamar, & kayu Jepang |

### 1.2 Tipografi & Inventaris Aset Grafis
- **Font Stack Tanpa CDN Eksternal:**
  `'Nunito', 'Quicksand', 'Hiragino Maru Gothic ProN', 'Yu Gothic UI', ui-rounded, system-ui, -apple-system, sans-serif`
- **5 Ilustrasi Hand-Drawn WebP (`src/assets/`, total ~423 KB):**
  - `title_hero.webp` (`1280 × 720`, `141 KB`) — Layar judul utama (dengan *Easter Egg* elus kucing)
  - `intro_airport.webp` (`960 × 540`, `92 KB`) — Slide Prolog 1
  - `intro_room.webp` (`960 × 540`, `67 KB`) — Slide Prolog 2
  - `intro_konbini.webp` (`960 × 540`, `117 KB`) — Slide Prolog 3
  - `portrait_raka.webp` (`256 × 256`, `6.4 KB`) — Potret Polaroid Raka (otomatis di-*inline* oleh Vite)
- **6 Ikon HUD SVG Kustom (`src/ui/assets.ts`):** `yen`, `hunger`, `energy`, `mental`, `health`, `language`.

---

## 2. Sistem Audio — Procedural SFX & Cozy Lo-Fi BGM (`src/engine/audio.ts`)

Pada **v0.7**, `CozyAudio` diperluas dengan **Cozy Pentatonic Lo-Fi BGM Generator** berbasis Web Audio API (tanpa berkas MP3 eksternal, 100% *offline* dan bebas lag):

| Fitur / Method | Karakter Suara | Pemicu / Kontrol |
| :--- | :--- | :--- |
| `playTap()` | `triangle` (`340 → 210 Hz`, `70 ms`) | Klik tombol UI & buka modal |
| `playStep()` | `sine` (`140–165 → 80 Hz`, `50 ms`) | Langkah kaki Raka saat berjalan |
| `playSuccess()` | Arpeggio 3 nada `sine` (`C5–E5–G5`) | Minigame selesai, kosakata baru, naik Rank Karier |
| `playAwkward()` | `triangle` turun (`240 → 185 Hz`, `180 ms`) | Salah tebak bahasa atau aksi gagal |
| **🎵 `startBgm()` / `stopBgm()` *(v0.7)*** | Progresi akor pentatonik hangat (`Fmaj7 → Em7 → Dm7 → Cmaj7`) ber-envelope lembut (`lowpass 900 Hz`, volume sangat halus `0.025`) | Bisa dinyalakan/dimatikan terpisah lewat tombol **🎵 BGM** di HUD (`state.bgmEnabled`), otomatis mengikuti interaksi pertama pengguna sesuai kebijakan autoplay browser |

---

## 3. Tech Stack & Arsitektur Kode

- **Bahasa & Bundler:** TypeScript `^5.7.2` (`tsc --noEmit`), Vite `^6.0.6`, `vite-plugin-singlefile` `^2.0.3`
- **Rendering:** Native HTML5 Canvas 2D + Vanilla CSS (`Zero runtime dependencies`)

```mermaid
flowchart LR
    MAIN["src/main.ts (Loop, Input, Transisi Scene)"] --> ENGINE["src/engine/ (Engine Generik + Audio BGM)"]
    MAIN --> UI["src/ui/ (HUD, Jurnal, 4 Minigame)"]
    ENGINE --> PACK["src/packs/jp/ (Country Pack Jepang: 60 Kata, 15 Event)"]
    UI --> PACK
    UI --> ASSETS["src/assets/ (5 WebP) & src/styles/main.css"]
    ENGINE --> TYPES["src/types/game.ts (Kontrak Data v0.7)"]
    PACK --> TYPES
```

---

## 4. Sistem Build, Save/Load & Migrasi Data

- **Dual Build (`vite.config.ts`):**
  - `npm run build` → `dist/` (`base: './'`, `assetsInlineLimit: 16384`) untuk hosting statis / GitHub Pages.
  - `npm run build:single` → `dist-single/index.html` untuk file HTML mandiri *offline*.
- **Auto-Save & Migrasi Aman (`src/engine/state.ts`):**
  - Disimpan otomatis ke `localStorage` (`merantau_jepang_proto_v2`) dan mendukung ekspor/impor **Kode Save Base64**.
  - Fungsi `hydrateState()` memastikan save lama dari versi `v0.1–v0.6` otomatis terisi nilai aman untuk properti baru v0.7 (`workCount`, `workStreak`, `lastWorkDay`, `diaryEntries`, `bonds.hana`, `bgmEnabled`).

---

## 5. Roadmap Menuju Production (v0.8 → v1.0+)

| Fase | Target Fitur | Tujuan Utama |
| :--- | :--- | :--- |
| **v0.7 (Aktif)** | 15 event cerita Bab 1, 60 kosakata, Jenjang Karier 3 Tingkat + Streak, Diskon Malam Konbini, Resep Masak `自炊`, Minigame Flashcard, Buku Harian `日記`, Bond Obaachan Hana, 5 Ending, & Cozy Lo-Fi BGM | Menyempurnakan kedalaman cerita, konsep, dan ritme gameplay Bab 1 |
| **v0.8 — PWA & Mobile Polish** | `manifest.webmanifest`, *Service Worker* (*offline-first*), ikon aplikasi, & optimasi rasio layar poni (*safe-area-inset*) | Bisa di-*install* langsung di HP layaknya game native (*Add to Home Screen*) |
| **v0.9 — Bab 2 & Musim Baru** | Hari 15–30, *upgrade* apartemen (1K → 1LDK), musim gugur/salju, relasi mendalam, & variasi kerja tingkat lanjut | Memberi perjalanan lanjutan pasca Bab 1 |
| **v1.0 — Production & Country Pack #2** | Galeri Koleksi Ending, *playtest* penuh, & kerangka **Country Pack #2** (Korea Selatan / Jerman) di `src/packs/` | Rilis publik stabil & skalabilitas seri *Merantau* lintas negara |

---

> ⬅️ [Atlas Kota & Minigame](./04-dunia-kota-dan-minigame.md) | 🏠 [Kembali ke Daftar Isi Utama](./README.md)
