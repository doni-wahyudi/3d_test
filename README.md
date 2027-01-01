# Merantau: Hari Pertama di Jepang (v0.7)

Game simulasi kehidupan **2.5D Isometrik** berbasis web tentang perjuangan seorang laki-laki Indonesia (**Raka**) yang merantau ke pinggiran Tokyo dengan kemampuan bahasa Jepang mulai dari nol.

## Fitur Utama (v0.7)
- **Kota Eksplorasi Hidup (`20 × 15`) & 8 Interior 2.5D** — Jelajahi **Lingkungan Sakura** dengan rel kereta komuter melintas, sungai & jembatan merah, mobil *kei-car*, 34 dekorasi kota, serta **8 ruangan/gedung yang dapat dimasuki** (Kamar 1K, *Konbini*, Gudang Logistik, Kafe, Klinik, Stasiun Kereta, Balai Kota, dan *Coin Laundry*).
- **Mekanik Hambatan Bahasa Jepang (60 Kosakata Nyata) & Minigame Flashcard** — 4 level pemahaman (`Lv.0–Lv.3`), fitur Translate HP, Buku Catatan Kosakata, dan **Latihan Flashcard Kilat (`日本語練習`)**.
- **Jenjang Karier 3 Tingkat + Streak & 4 Minigame Interaktif**:
  - **Pekerja (Shift Gudang):** Sortir 4 dari 5 label Kanji (`割れ物注意`, `冷蔵`, `至急`, `天地無用`, `日時指定`) bersama **Senpai Sato** — naik dari `新人` hingga `シフトリーダー`.
  - **Freelance (Kreatif):** 3 *brief* desain berbahasa Jepang (Kafe Kissa, Toko Kue Wagashi, Toko Buku Aoyama) — naik dari `駆け出し` hingga `信頼クリエイター`.
  - **Kasir *Konbini* & Diskon Malam (`割引 -30%`):** Belanja 6 produk (termasuk Telur `卵`), stiker diskon kuning otomatis saat blok **🌙 Malam**, & timer antrean kasir 15 detik.
  - **Masak Mandiri (`自炊`):** Racik **Nasi Telur Kecap & Sayur Rantau** di Dapur Mini Kamar 1K.
- **Cerita Bab 1 Lengkap (15 Event Harian), Buku Harian (`日記`), 4 Bond NPC & 5 Ending** — Alur Hari 2–14 penuh (termasuk Rahasia Diskon Malam, Konflik Kerja Hari 10, Festival Lentera Sakura Hari 12, Surat Balasan Ibu Hari 14), **Buku Harian Perjalanan**, 7 NPC (4 skor relasi: Kenji, Mentor, Ibu, Obaachan Hana), Jurnal Misi, dan **5 ending bercabang**.
- **Visual *Cozy Storybook*, Cozy Lo-Fi BGM & Auto-Save** — 5 ilustrasi *hand-drawn* WebP, 6 ikon HUD SVG kustom, **Cozy Pentatonic BGM & SFX Web Audio API**, auto-save `localStorage`, serta ekspor/impor kode save Base64.

---

## Dokumentasi Lengkap (GDD, Story & Arsitektur)

Seluruh rancangan game disusun rapi dan saling terhubung mulai dari dokumen indeks utama:

- 🏠 [**Indeks Utama Dokumentasi (`docs/README.md`)**](./docs/README.md)
  1. [**01 — GDD & Core Gameplay Loop**](./docs/01-gdd-dan-core-loop.md) — Konsep, 4 Pilar Desain, diagram Core Loop, Jenjang Karier, Diskon Malam, Masak `自炊`, & ekonomi Yen.
  2. [**02 — Story Bible, NPC & 5 Ending**](./docs/02-cerita-npc-dan-ending.md) — Profil Raka & 7 NPC, 15 event harian lengkap (Hari 2–14), Buku Harian (`日記`), Jurnal Misi, & 5 Ending.
  3. [**03 — Sistem Bahasa Jepang & 60 Kosakata**](./docs/03-sistem-bahasa-jepang.md) — Mekanik 4 level bahasa, Minigame Flashcard, & katalog lengkap seluruh 60 kosakata Jepang.
  4. [**04 — Atlas Kota 20×15, 8 Interior & 4 Minigame**](./docs/04-dunia-kota-dan-minigame.md) — Peta distrik, 34 dekorasi, 8 interior gedung, & rincian 4 minigame.
  5. [**05 — Visual, Audio, Arsitektur & Roadmap**](./docs/05-visual-audio-dan-arsitektur.md) — Palet warna, aset WebP/SVG, Cozy BGM & SFX Web Audio API, struktur kode, *Save/Load*, & roadmap v1.0.

---

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Build produksi (standar untuk hosting / GitHub Pages):

```bash
npm run build
```

Build *single-file* HTML mandiri (`dist-single/index.html`):

```bash
npm run build:single
```

## Deploy ke GitHub Pages
Proyek ini memiliki workflow GitHub Actions ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)) yang membangun `dist/` dan men-deploy ke GitHub Pages saat ada `push` ke branch `main`.
