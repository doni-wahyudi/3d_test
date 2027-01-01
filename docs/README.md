# 📚 Dokumentasi Utama — Merantau: Hari Pertama di Jepang

> **Status Versi Saat Ini:** **v0.9** (*Sentuhan Hangat & Mini-Game Taktil — Distrik Sakura `26×18`, 13 Interior, 6 Mini-Game Taktil termasuk Jam Ramai Ramen & Racik Warna, Struk `レシート`, Kartu Stempel 3×, Notepad `Hari ini`, Peta Lintas Gedung, Monolog Batin, Album 4 Kucing & 60 Kosakata*)
> **Genre:** Isometric 2.5D Cozy Life, Career & Language-Barrier Simulator
> **Platform:** Web Game (Desktop & Mobile Browser, siap PWA & GitHub Pages)

Dokumen ini adalah **peta utama dokumentasi proyek**. Seluruh rancangan game—mulai dari *Game Design Document (GDD)*, alur cerita 14 hari lengkap, sistem bahasa Jepang, tata letak kota, hingga arsitektur kode—dipisahkan menjadi beberapa dokumen terfokus agar mudah dibaca, direvisi, dan dikembangkan menuju tahap *production*.

---

## 🗺️ Daftar Isi Dokumentasi

| No | Dokumen | Ringkasan Isi |
| :---: | :--- | :--- |
| **01** | [**GDD & Core Gameplay Loop**](./01-gdd-dan-core-loop.md) | Konsep utama, 3 Pilar Desain, diagram Core Loop, sistem 5 stat HUD, **Jenjang Karier 3 Tingkat & Streak**, **Diskon Malam `割引`**, **Masak Rantau `自炊`**, ekonomi Yen (`¥`), dan arsitektur *Country Pack*. |
| **02** | [**Story Bible, NPC & Ending**](./02-cerita-npc-dan-ending.md) | Latar belakang **Raka**, 3 slide Prolog, perbandingan jalur **Pekerja vs. Freelance**, profil **7 NPC (4 NPC Berelasi penuh)**, kronologi lengkap **15 Event Cerita Harian (Hari 2–14)**, **Buku Harian (`日記`)**, Jurnal Misi Bab 1, dan **5 Ending Bercabang**. |
| **03** | [**Sistem Bahasa Jepang & 60 Kosakata**](./03-sistem-bahasa-jepang.md) | Mekanik 4 level pemahaman bahasa (`Lv.0–Lv.3`), Translate HP, **Minigame Latihan Flashcard (`日本語練習`)**, serta **katalog lengkap seluruh 60 kosakata Jepang nyata**. |
| **04** | [**Atlas Kota 26×18, 13 Interior & 6 Minigame**](./04-dunia-kota-dan-minigame.md) | Peta distrik **Lingkungan Sakura (`26 × 18`)**, lalu lintas 2 arah, daftar **13 interior 2.5D**, **Album 4 Kucing**, **Struk `レシート`**, **Kartu Stempel 3×**, dan rincian **6 Minigame Interaktif**. |
| **05** | [**Visual, Audio, Arsitektur & Roadmap**](./05-visual-audio-dan-arsitektur.md) | *Art direction* (palet warna, aset WebP, ikon SVG), **Cozy Lo-Fi BGM & SFX prosedural** Web Audio API, peta struktur kode TypeScript (`src/`), sistem *Save/Load*, dan rencana pengembangan menuju **v1.0 Production**. |
| **06** | [**Riset Referensi Gameplay & Mini-Game**](./06-riset-referensi-gameplay.md) | Hasil riset langsung **Mengejar Mimpi Simulator**: prinsip *gameplay* ringan (*progressive disclosure*, *fail-gentle*, navigasi `Antar ke sana`), contoh interaksi & humor hangat, bedah **4 mini-game taktil**, serta rekomendasi penerapan ke **Merantau Jepang**. |

---

## 🎯 Ringkasan Cepat Proyek

- **Premis:** Seorang laki-laki Indonesia (**Raka**) merantau ke pinggiran Tokyo dengan tabungan awal pas-pasan dan kemampuan bahasa Jepang mulai dari **nol**. Pemain harus bertahan hidup di kamar 1K, meniti jenjang karier sebagai **Pekerja** atau **Freelance**, memanfaatkan strategi hidup nyata seperti **diskon malam *konbini* (`割引`)** dan **masak sendiri (`自炊`)**, mengurus administrasi warga di Balai Kota, menjalin relasi dengan warga lokal, serta merekam jejak hidupnya dalam **Buku Harian Perjalanan (`日記`)**.
- **Keunikan Utama:** Hambatan bahasa menjadi *gameplay* nyata—label rak *konbini*, tombol remote AC, stiker paket gudang, *brief* klien, papan stasiun, hingga loket Balai Kota awalnya tampil dalam bahasa Jepang asli, lalu perlahan terbuka artinya melalui eksplorasi, Translate HP, dan latihan *flashcard*.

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
| **v0.8** | **Perluasan Kota & Warga:** Distrik Sakura `26 × 18`, **5 gedung baru** (Toko Buku, Kantor Pos, Kedai Ramen, Toko Roti, Sento — total **13 interior 2.5D**), rumah warga, jembatan kayu selatan, 2 arah lalu lintas mobil, serta **NPC penjaga biasa (tanpa story)** di dalam & luar gedung (7 pejalan kaki + 6 penjaga luar + 4 staf tambahan interior) | ✅ Selesai |
| **v0.9** | **Sentuhan Hangat & Mini-Game Taktil:** Notepad **`Hari ini`** klik-jalan, **Peta Lintas Gedung** berfilter, **Monolog Batin *Idle***, **Mimpi Pagi**, pesan **`Grup Alumni SMA`** interaktif, **Struk Kertas `レシート`**, **Kartu Stempel 3×**, **Album 4 Kucing Sakura**, serta **2 Mini-Game Taktil Baru** (*Jam Ramai Kedai Ramen 3×2* & *Racik Warna Tema Jepang*) | ✅ Selesai |
| **v1.0** | PWA penuh (*Add to Home Screen*), Bab 2 (apartemen 1LDK & musim gugur/dingin), & *Country Pack* negara kedua | 🔜 Rencana |
