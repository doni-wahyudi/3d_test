# Merantau: Hari Pertama di Jepang (v0.9)

Game simulasi kehidupan **2.5D Isometrik** berbasis web tentang perjuangan seorang laki-laki Indonesia (**Raka**) yang merantau ke pinggiran Tokyo dengan kemampuan bahasa Jepang mulai dari nol.

## Fitur Utama (v0.9)
- **Kota Eksplorasi Luas (`26 × 18`) & 13 Interior 2.5D** — Jelajahi **Lingkungan Sakura** dengan rel kereta komuter, sungai & 2 jembatan, mobil 2 arah, rumah warga, penjaga gedung, serta **13 ruangan/gedung yang dapat dimasuki** (Kamar 1K, *Konbini*, Gudang Logistik, Kafe, Klinik, Stasiun Kereta, Balai Kota, *Coin Laundry*, Toko Buku, Kantor Pos, Kedai Ramen, Toko Roti, & Pemandian Sento).
- **Gameplay Ringan & Sentuhan Hangat** — **Notepad `Hari ini`** klik-jalan yang bisa dilipat, **Peta Lintas Gedung** berfilter dari lokasi mana pun, **Monolog Batin *idle***, **Mimpi Pagi**, balasan pesan **`Grup Alumni SMA`**, konfirmasi reset 2-ketuk *inline*, **Kartu Stempel 3× (`スタンプカード`)**, dan **Album 4 Kucing Sakura (`ねこアルバム`: Mikan, Kuro, Mochi, Sora)**.
- **6 Mini-Game Taktil & Struk Kertas Jepang (`レシート`)**:
  - **🍜 Jam Ramai Kedai Ramen (3×2):** Racik kuah & topping Jepang selama 45 detik (waktu dijeda di pelanggan pertama!) dengan struk `レシート`.
  - **🎨 Racik Warna Tema Jepang:** Teteskan 5 botol tinta (`赤 黄 青 白 黒`, maks 6 tetes) untuk mencocokkan palet Sakura, Matcha, & Senja Tokyo.
  - **📦 Shift Gudang Logistik:** Sortir 4 dari 5 label Kanji bersama **Senpai Sato** — naik dari `新人` hingga `シフトリーダー`.
  - **💻 Brief Freelance Kreatif:** 3 *brief* desain berbahasa Jepang — naik dari `駆け出し` hingga `信頼クリエイター`.
  - **🧾 Kasir *Konbini* & Diskon Malam (`割引 -30%`):** Belanja 6 produk dengan stiker diskon kuning otomatis saat **🌙 Malam** & timer antrean 15 detik.
  - **🃏 Latihan Flashcard (`日本語練習`)** & **Masak Mandiri (`自炊`)** di Kamar 1K.
- **Cerita Bab 1 Lengkap (15 Event Harian), Buku Harian (`日記`), 60 Kosakata, 4 Bond NPC & 5 Ending** — Alur Hari 2–14 penuh, 60 kosakata Jepang nyata, **Cozy Pentatonic BGM & SFX Web Audio API**, auto-save `localStorage`, serta ekspor/impor kode save Base64.

---

## Dokumentasi Lengkap (GDD, Story & Arsitektur)

Seluruh rancangan game disusun rapi dan saling terhubung mulai dari dokumen indeks utama:

- 🏠 [**Indeks Utama Dokumentasi (`docs/README.md`)**](./docs/README.md)
  1. [**01 — GDD & Core Gameplay Loop**](./docs/01-gdd-dan-core-loop.md) — Konsep, 4 Pilar Desain, diagram Core Loop, Jenjang Karier, Diskon Malam, Masak `自炊`, & ekonomi Yen.
  2. [**02 — Story Bible, NPC & 5 Ending**](./docs/02-cerita-npc-dan-ending.md) — Profil Raka & 7 NPC, 15 event harian lengkap (Hari 2–14), Buku Harian (`日記`), Jurnal Misi, & 5 Ending.
  3. [**03 — Sistem Bahasa Jepang & 60 Kosakata**](./docs/03-sistem-bahasa-jepang.md) — Mekanik 4 level bahasa, Minigame Flashcard, & katalog lengkap seluruh 60 kosakata Jepang.
  4. [**04 — Atlas Kota 26×18, 13 Interior & 6 Minigame**](./docs/04-dunia-kota-dan-minigame.md) — Peta distrik, 13 interior gedung, Album 4 Kucing, Struk `レシート`, & rincian 6 minigame.
  5. [**05 — Visual, Audio, Arsitektur & Roadmap**](./docs/05-visual-audio-dan-arsitektur.md) — Palet warna, aset WebP/SVG, Cozy BGM & SFX Web Audio API, struktur kode, *Save/Load*, & roadmap v1.0.
  6. [**06 — Riset Referensi Gameplay & Mini-Game**](./docs/06-riset-referensi-gameplay.md) — Bedah mendalam *Mengejar Mimpi Simulator*: prinsip *gameplay* ringan, interaksi hangat, 4 mini-game taktil, & rekomendasi penerapan.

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
