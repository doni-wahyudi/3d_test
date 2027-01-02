# 📚 Dokumentasi Utama — Merantau: Hari Pertama di Jepang

> **Status Versi Saat Ini:** **v0.19 — De-clutter & Fun Pass ✅** (*Modal cerita **2 tahap bebas scroll**, pemisahan rapi **Papan Kamar** vs **Jurnal Misi & Relasi**, **Progressive HUD Hari 1**, upgrade minigame kerja utama **Ban Berjalan Gudang + Combo** & **Studio Poster Live Freelance**, **⚡ Jawab Lancar Kasir**, & **Floating Feedback** di kanvas 2.5D — seluruh **44 Cerita, 13 Bond NPC, 10 Prestasi & 90 Kosakata** kini makin ringan dan bikin betah!*)
> **Genre:** Isometric 2.5D Cozy Life, Career & Language-Barrier Simulator
> **Platform:** Web Game (Desktop & Mobile Browser, siap PWA & GitHub Pages)

Dokumen ini adalah **peta utama dokumentasi proyek**. Seluruh rancangan game—mulai dari *Game Design Document (GDD)*, alur cerita 14 hari lengkap, sistem bahasa Jepang, tata letak kota, hingga arsitektur kode—dipisahkan menjadi beberapa dokumen terfokus agar mudah dibaca, direvisi, dan dikembangkan menuju tahap *production*.

---

## 🗺️ Daftar Isi Dokumentasi

| No | Dokumen | Ringkasan Isi |
| :---: | :--- | :--- |
| **01** | [**GDD & Core Gameplay Loop**](./01-gdd-dan-core-loop.md) | Konsep utama, 5 Pilar Desain, diagram Core Loop, **3 Impian Rantau**, **10 Stempel Pencapaian**, **Mode Kolektor Pasca-Bab 1**, sistem 5 stat HUD, **Jenjang Karier 3 Tingkat & Streak**, **Diskon Malam `割引`**, **Masak Rantau `自炊`**, & ekonomi Yen (`¥`) seimbang 14 hari. |
| **02** | [**Story Bible, NPC, Bond Event & 6 Ending**](./02-cerita-npc-dan-ending.md) | Latar belakang **Raka**, 4 slide Prolog, cabang **Pekerja vs. Freelance**, **6 NPC Berelasi (13 Bond Event Lv.2/Lv.3)**, **7 Side-Story Gedung Ikonik**, **Memori Pilihan (`storyFlags`)**, **Rapor Kenangan Epilog**, **Buku Harian (`日記`)**, & **6 Ending**. |
| **03** | [**Sistem Bahasa Jepang (v0.18): Hiragana→Katakana→Kanji, Audio 🔊 & 90 Kosakata**](./03-sistem-bahasa-jepang.md) | Kurikulum aksara berjenjang (**Hiragana → Katakana → Kanji**), **Audio Pelafalan `ja-JP` (`🔊`)**, mekanik **2 kata baru per interaksi dengan arti dalam kurung**, **Flashcard Review Flip Interaktif**, serta **katalog 90 kosakata Jepang nyata**. |
| **04** | [**Atlas Kota Kotak 46×33, 19 Interior & 6 Minigame**](./04-dunia-kota-dan-minigame.md) | Peta distrik **Lingkungan Sakura (`46 × 33`)** dengan 3 blok kotak tertutup & 4 persimpangan vertikal, arsitektur bertingkat (1–6 lantai), **19 interior 2.5D** & **61 produk belanja**, **Indikator `❗` di NPC**, **Peta Rekomendasi 3 Pilihan**, **Kompas 1-Klik**, & **6 Minigame**. |
| **05** | [**Visual, Audio, Arsitektur & Roadmap**](./05-visual-audio-dan-arsitektur.md) | *Art direction* (palet warna, aset WebP, ikon SVG), **Cozy Lo-Fi BGM, SFX & Pelafalan Jepang Web Speech API**, peta struktur kode TypeScript (`src/`), sistem *Save/Load*, dan rencana menuju **v1.0 Production**. |
| **06** | [**Riset Referensi Gameplay & Mini-Game**](./06-riset-referensi-gameplay.md) | Hasil riset langsung **Mengejar Mimpi Simulator**: prinsip *gameplay* ringan (*progressive disclosure*, *fail-gentle*, navigasi `Antar ke sana`), contoh interaksi & humor hangat, bedah **4 mini-game taktil**, serta rekomendasi penerapan ke **Merantau Jepang**. |

---

## 🎯 Ringkasan Cepat Proyek

- **Premis:** Seorang laki-laki Indonesia (**Raka**) merantau ke pinggiran Tokyo dengan tabungan awal pas-pasan dan kemampuan bahasa Jepang mulai dari **nol**. Pemain memilih jalur karier (**Pekerja** atau **Freelance**, masing-masing punya cabang cerita & Bond Lv.3 eksklusif!) serta **Impian Rantau**, belajar aksara bertahap (**Hiragana → Katakana → Kanji**) lengkap dengan pelafalan suara asli (`🔊`), bertahan hidup di kamar 1K, serta menjalani **44 event cerita** dengan **memori pilihan (`storyFlags`)** yang tercatat hingga **Rapor Kenangan Epilog**!
- **Keunikan Utama:** Progres bahasa langsung membuka **pilihan balasan Bahasa Jepang asli** dalam cerita & Bond Event NPC; setiap interaksi mengenalkan **2 kata baru dengan arti dalam kurung** yang bisa langsung didengar (`🔊`) dan di-review lewat **Flashcard Flip** hingga hafal!

---

## 🚀 Ringkasan Progres Versi

| Versi | Fokus Utama | Status |
| :--- | :--- | :--- |
| **v0.1** | Prototipe kamar 1K isometrik 2.5D, HUD, 17 kosakata, & demo kasir *Konbini* | ✅ Selesai |
| **v0.2** | Minigame sortir 4 paket, *brief* freelance, timer antrean kasir, cuaca hujan, & 30 kosakata | ✅ Selesai |
| **v0.3** | Upgrade visual: 5 ilustrasi *hand-drawn* WebP, potret Polaroid, ikon SVG HUD, & detail kamar | ✅ Selesai |
| **v0.4** | Peta kota eksplorasi 2.5D + *pathfinding* A\*, vending machine, papan jalan, & kucing trotoar | ✅ Selesai |
| **v0.5** | Kota luas `18 × 14`, sungai + jembatan merah, dekorasi pohon/bunga, & interior 4 gedung | ✅ Selesai |
| **v0.6** | Kota hidup `20 × 15` (kereta komuter, mobil, lampu lalu lintas), 3 gedung baru, 7 NPC, 10 event harian, 45 kosakata, & Jurnal Misi | ✅ Selesai |
| **v0.7** | **Ekspansi Cerita & Sistem:** 15 event cerita lengkap (Hari 2–14), 60 kosakata, Jenjang Karier 3 Tingkat + Streak, Diskon Malam Konbini (`割引`), Resep Masak (`自炊`), Minigame Flashcard, Buku Harian (`日記`), Bond Obaachan Hana, 5 Ending, & Cozy Lo-Fi BGM | ✅ Selesai |
| **v0.8** | **Perluasan Kota & Warga:** Distrik Sakura `26 × 18`, **5 gedung baru** (Toko Buku, Kantor Pos, Kedai Ramen, Toko Roti, Sento — total **13 interior 2.5D**), rumah warga, jembatan kayu selatan, 2 arah lalu lintas mobil, serta **NPC penjaga biasa (tanpa story)** | ✅ Selesai |
| **v0.9** | **Sentuhan Hangat & Mini-Game Taktil:** Notepad **`Hari ini`** klik-jalan, **Peta Lintas Gedung** berfilter, **Monolog Batin *Idle***, **Mimpi Pagi**, pesan **`Grup Alumni SMA`** interaktif, **Struk Kertas `レシート`**, **Kartu Stempel 3×**, **Album 4 Kucing Sakura**, serta **2 Mini-Game Taktil Baru** (*Jam Ramai Kedai Ramen 3×2* & *Racik Warna Tema Jepang*) | ✅ Selesai |
| **v0.10** | **Metropolis Distrik Sakura `44 × 26` & Skala Arsitektur Bertingkat:** Ruang antar-bangunan lega (`2–4` ubin, 607 ubin jalan), tinggi & luas bangunan proporsional (Menara Perkantoran 5 Lantai — **14 interior**, Menara Bisnis 6 Lantai, Balai Kota 4 Lantai, Apartemen 3 Lantai, ruko 2 Lantai, kedai 1 Lantai) | ✅ Selesai |
| **v0.11** | **Jaringan Jalan Blok Kota Kotak (`46 × 33`), Butik Pakaian & Toko Furnitur:** 2 boulevard Timur–Barat + 4 jalan persimpangan Utara–Selatan membentuk **3 blok kota kotak tertutup**, **Butik Pakaian Sakura (2 Lantai)**, & **Toko Furnitur Sakura (3 Lantai)** — total **16 interior 2.5D** | ✅ Selesai |
| **v0.12** | **Distrik Belanja Lengkap (19 Interior & 61 Produk):** Tambah **3 toko 2 lantai baru** (**🛒 Supermarket & 100 Yen**, **📱 Toko Elektronik**, **🚲 Toko Sepeda & Olahraga**), plus perluasan katalog semua toko (Konbini 9, Butik 8 outfit, Furnitur 10 live di kamar, Roti 4, Ramen 4, Buku 4, Kafe 3, Vending 5) | ✅ Selesai |
| **v0.13** | **Ekspansi Cerita & Konsep Hidup Merantau:** Sistem **3 Impian Rantau** (*Banggakan Keluarga*, *Warga Fasih Sakura*, *Hunian & Karier Mandiri*) dengan bonus pasif & epilog khusus, **2 NPC Cerita Baru** (**🇮🇩 Mas Dimas** & **👩🏻‍🎨 Rina** — total **6 NPC Berelasi**), **5 Side-Story Lokasi** (total **20 Event Cerita**), **8 Stempel Pencapaian**, **70 Kosakata**, & **Ending ke-6 (`Impian Rantau Terwujud`)** | ✅ Selesai |
| **v0.14** | **Kurikulum Aksara Berjenjang & Kosakata Bertahap:** Task belajar **1. Hiragana → 2. Katakana → 3. Kanji Dasar** (9 pelajaran + kartu mnemonik + kuis), pemasukan **2 kata baru per interaksi dengan arti di dalam kurung**, **Flashcard Flip Review Interaktif** (arti dalam kurung otomatis hilang setelah 3× muncul atau lulus review lalu pindah kata baru!), & **80 Kosakata Jepang** | ✅ Selesai |
| **v0.15** | **Kedalaman Story, Bond Event NPC & Audio Pelafalan:** **10 Bond Event Bertingkat (Lv.2 & Lv.3)** untuk semua 6 NPC dengan hadiah item/Yen/cerita emosional, **Dialog Adaptif Bahasa** (pilihan balasan Bahasa Jepang terbuka sesuai lulus Hiragana/Katakana), **Klimaks Festival Lentera Hari 12** pilih teman, **Indikator `❗` Cerita Baru** di Notepad/Peta/Papan/NPC Interior, **Tombol Pelafalan `🔊` (`ja-JP`)** di Flashcard, Kurikulum, Kamus & Dialog, & **85 Kosakata** | ✅ Selesai |
| **v0.16** | **Alur Ringan, Terarah & Bebas Jelajah:** **Kompas Langkah Santai 1-Klik** (adaptif & bisa diminimalkan jadi mode bebas penuh), **Setup Hari 1 Ringan** (siap mulai 1 klik), **Peta Rekomendasi 3 Pilihan Cepat** + tombol `🛏️ Pulang Tidur` lintas scene, **Panduan Ritme Harian (`🧭`)**, & **Hitbox Klik 2.5D Vertikal** (papan dinding, pintu, NPC, & gedung bertingkat langsung responsif!) | ✅ Selesai |
| **v0.18** | **Story & Concept Lock (Fase 1 + 2 Tuntas!):** **4 Event Karier Eksklusif** (Pekerja vs. Freelance Minggu 1 & 2), **3 Bond Event Lv.3 Baru** (Senpai Sato `正社員`, Ibu Tanaka Portofolio, Ibu Paket Rindu — total **13 Bond Event**), **4 Side-Story Gedung Ikonik** (*Sento, Kantor Pos, Toko Buku, Stasiun* — total **44 Event Cerita**), **Memori Pilihan (`storyFlags`)**, **10 Stempel Prestasi**, **Rapor Kenangan Epilog Personal**, **Mode Kolektor Pasca-Bab 1**, *Balance Pass* 14 Hari, & **90 Kosakata Jepang** | ✅ Selesai |
| **v0.19** | **De-clutter & Fun Pass (Ringan, Taktil & Bikin Betah):** Modal cerita **2 tahap bebas scroll**, pemisahan rapi **Papan Kamar** (Tagihan+Dekor) vs **Jurnal** (1 pintu **Misi & Relasi**), **Progressive HUD Hari 1** yang lega, upgrade 2 minigame kerja utama (**📦 Ban Berjalan Gudang + 🔥 Combo** & **🎨 Studio Poster Live Freelance**), tombol **⚡ Jawab Lancar** di Kasir Konbini, serta **Floating Feedback** melayang langsung di atas Raka pada kanvas 2.5D! | ✅ Selesai |
| **v1.0** | **Tahap Production Polish:** Potret ekspresi 6 NPC, efek cuaca/musim, Mobile UX & PWA penuh (*Add to Home Screen*), serta *Country Pack* negara kedua | 🔜 Tahap Berikutnya |
