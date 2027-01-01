# 04 — Atlas Kota 20×15, 8 Interior 2.5D & Panduan 4 Minigame

[← 03 Sistem Bahasa Jepang](./03-sistem-bahasa-jepang.md) · [Indeks Utama](./README.md) · [05 Visual, Audio & Arsitektur →](./05-visual-audio-dan-arsitektur.md)

---

## 1. Atlas Distrik Lingkungan Sakura (`20 × 15` Tile Isometrik)

Saat Raka melangkah keluar dari pintu Apartemen 1K (`さくら荘`), ia langsung memasuki peta distrik **Lingkungan Sakura** yang dapat dieksplorasi bebas dengan **tap/klik jalan (pathfinding A\*)**, **`WASD + E`**, atau tombol **`🗺️ Peta Cepat`** di HUD.

```mermaid
flowchart TB
    Rail["🚆 Rel Kereta Utara (Kereta Komuter 電車 melintas berkala + 踏切)"]
    subgraph Utara["Sisi Utara Jalan Utama"]
        Apt["🏠 Apartemen 1K (さくら荘) + 🥤 Vending"]
        Sta["🚉 Stasiun Sakura (さくら駅)"]
        Kon["🏪 Konbini 24H (コンビニ · 割引 Malam!) + 📮 Pos Merah"]
        Hall["🏛️ Balai Kota Sakura (さくら区役所)"]
    end
    Road["🛣️ Jalan Raya Utama (Mobil Kei-Van · 🚦 Lampu Lalu Lintas · 3 Zebra Cross · 🌉 Jembatan Merah di atas Sungai Kecil)"]
    subgraph Selatan["Sisi Selatan Jalan Utama"]
        War["📦 Gudang Sato (物流倉庫)"]
        Lau["🧺 Coin Laundry (コインランドリー)"]
        Caf["☕ Kafe Kissa (喫茶店)"]
        Cli["🏥 Klinik Sakura (クリニック)"]
        Prk["🌳 Taman & Gerbang Torii (さくら公園) + 🧑🏻 Kenji · 👩🏻‍💼 Aoi-san"]
    end

    Rail --- Sta
    Utara --- Road
    Road --- Selatan
```

### Elemen Lingkungan & 34 Dekorasi Hidup
- **Infrastruktur Jalan & Rel:** Jalur rel kereta utara lengkap dengan bantalan kayu & 2 palang perlintasan (`踏切`), jalan aspal utama dengan 3 *zebra cross* (`横断歩道`), trotoar dengan jalur kuning **tenji blocks**, gang samping utara–selatan, dan **lampu lalu lintas (`信号機`)**.
- **Sungai & Jembatan:** Kanal kecil berkilau (`gx = 14`) dengan animasi riak air, dinding batu, dan **jembatan berpagar merah bergaya Jepang** menuju Balai Kota & Taman Sakura.
- **Kehidupan Kota Dinamis:** **Kereta komuter hijau-krem**, **mobil *kei-van***, **3 warga pejalan kaki**, **kelopak sakura melayang** / **hujan**, serta **6 lampu jalan** + **2 lentera batu kuil (`石灯籠`)**.
- **Dekorasi Estetik:** 12 pohon (sakura & pohon hijau jalanan), pagar tanaman, 6 petak bunga, kotak pos merah (`〒`), halte bus (`バス停`), 2 rak sepeda parkir, bangku taman, serta **Kucing Oren Jalanan**.

---

## 2. Daftar Lengkap 8 Interior 2.5D yang Bisa Dimasuki

Setiap bangunan memiliki peta ruangan `6 × 6` isometrik dengan tema warna, furnitur khas, NPC penjaga, dan pintu keluar yang menempatkan Raka tepat di trotoar depan gedung:

| No | Gedung (`location`) | Tag HUD | NPC di Dalam | Objek Interaktif & Manfaat |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **🏠 Kamar 1K (`room`)** | `KAMAR 1K` | — *(Pribadi)* | **Futon** (tidur/rebahan), **Meja & Laptop** (belajar bahasa, **Latihan Flashcard**, proyek freelance, pindah jalur), **Rice Cooker** (makan / **masak resep `自炊`**), **Papan Catatan** (tagihan, Jenjang Karier, Jurnal Misi, 4 Relasi NPC, toko dekorasi), **Pintu Keluar** |
| **2** | **🏪 Konbini 24H (`konbini`)** | `KONBINI 24H` | **Kasir Konbini** | **Rak Makanan** (6 produk termasuk **Telur `卵`** & **Stiker Diskon Malam `割引 -30%`** saat blok Malam), **Meja Kasir & Microwave** (minigame kasir ber-timer), **Pintu Otomatis** |
| **3** | **📦 Gudang Sato (`warehouse`)** | `GUDANG SATO` | **Senpai Sato** | **Meja Sortir Paket** (Shift Sortir 4 dari 5 label Kanji + Bonus Rank & Streak), **Meja Kepala Gudang** (ngobrol / pindah jalur), **Papan Label Kanji** (`+8 XP`), **Pintu Gerbang** |
| **4** | **☕ Kafe Kissa (`cafe`)** | `KAFE KISSA` | **Ibu Tanaka** | **Bar Kopi** (pesan kopi `¥350` → `+14 Mental, +12 Energi` / pindah jalur), **Meja Laptop** (3 Brief Freelance + Bonus Rank & Streak), **Rak Majalah** (`+8 XP, +6 Mental`), **Pintu Kafe** |
| **5** | **🏥 Klinik Sakura (`clinic`)** | `KLINIK SAKURA` | **Dokter / Apoteker** | **Resepsionis & Apotek** (`+45 Kesehatan`, `¥1.200` atau **`¥500`** dengan `保険証`), **Bangku Tunggu** (`+10 Energi, +4 Mental`), **Poster Kesehatan** (`+8 XP`), **Pintu Klinik** |
| **6** | **🚉 Stasiun Sakura (`station`)** | `STASIUN SAKURA` | **Pak Ekiin** | **Mesin Tiket & Kartu IC** (`¥500` untuk Kartu IC `切符`, `+14 XP, +10 Mental`), **Peta Jalur Tokyo** (`+12 XP`), **Loket Pak Ekiin** (`+8 Mental, +8 XP`), **Pintu Keluar (`出口`)** |
| **7** | **🏛️ Balai Kota (`cityhall`)** | `BALAI KOTA` | **Aoi-san** | **Loket Domisili & Asuransi** (`住民票 & 保険証` → `+¥2.000` tunjangan + diskon Klinik 58% + `+20 XP`), **Rak Panduan Warga Asing** (`+10 XP`), **Pintu Balai Kota** |
| **8** | **🧺 Coin Laundry (`laundry`)** | `COIN LAUNDRY` | **Obaachan Hana** | **3 Mesin Cuci & Pengering Animasi** (`¥300` → `+16 Mental, +10 Sehat, +12 XP`), **Meja Lipat & Obaachan Hana** (`+10 Mental, +10 XP, +12 Bond Hana`), **Pintu Laundry** |

---

## 3. Rincian 4 Minigame Interaktif & Aktivitas Jalanan

### A. Minigame #1 — Kasir *Konbini* & Diskon Malam (`割引`)
- **Fase 1 — Rak Makanan (6 Produk):** `おにぎり ¥180`, `お弁当 ¥580`, `カップ麺 ¥150`, `野菜セット ¥420`, `卵 (Telur) ¥220`, `温かいお茶 ¥140`.
  - **Fitur v0.7 — Diskon Malam (`割引 -30%`):** Saat blok waktu **🌙 Malam**, `おにぎり`, `お弁当`, `野菜セット`, dan `卵` otomatis mendapat stiker kuning **-30%**!
- **Fase 2 — Meja Kasir Ber-Timer (15 Detik):** 4 pertanyaan acak kasir dengan bar antrean 15 detik.

### B. Minigame #2 — Sortir Paket Gudang (Jalur Pekerja)
- Pemain menyortir **4 paket acak** dari **5 stiker Kanji** (`割れ物注意`, `冷蔵`, `至急`, `天地無用`, dan baru v0.7: **`日時指定` / Kiriman Terjadwal** → Zona Kirim Kilat).
- **Perhitungan Hadiah (v0.7):** `¥3.000 + (Akurasi × ¥2.200) + Bonus Rank (+¥0 / +¥600 / +¥1.200) + Bonus Streak (+¥250 × min(streak, 4))`, ditambah `+12–24 XP Bahasa` dan `+6–14` Bond Senpai Sato.

### C. Minigame #3 — Susun Brief Klien (Jalur Freelance)
- **3 Brief Lokal** yang bergilir (termasuk **Brief #3 baru v0.7: Pamflet Promo Toko Buku Aoyama** dengan kosakata `おすすめ`, `割引`, `丁寧`!):
  1. *Poster Menu Musim Semi — Kafe Kissa* (Ibu Tanaka)
  2. *Desain Banner Toko Kue Wagashi* (Pak Kenji)
  3. *Pamflet Rekomendasi Buku Musim Semi* (Toko Buku Aoyama · `¥6.200`)
- **Perhitungan Hadiah (v0.7):** Skala `45%–100%` bayaran proyek `+ Bonus Rank (+¥0 / +¥700 / +¥1.400) + Bonus Streak (+¥250 × min(streak, 4))`.

### D. Minigame #4 — Latihan Flashcard Bahasa Jepang (`日本語練習` · Baru v0.7!)
- Dapat dimulai dari **Meja Belajar di Kamar** atau tombol **Latihan Kilat** di **Buku Kosakata** (biaya `-10 Energi`, maju 1 blok waktu).
- Menampilkan **3 kartu pertanyaan bahasa Jepang** secara berurutan (memprioritaskan kosakata yang baru dipelajari atau masih terkunci di level saat ini), lengkap dengan *hint* visual dan 3 pilihan arti Bahasa Indonesia.
- **Hadiah:** `+15 XP` dasar + `+5 XP` per jawaban benar (maksimal **`+30 XP Bahasa`**), langsung membuka/mencatat kosakata yang dijawab benar ke Buku Kosakata, plus **`+6 Mental`** bila skor sempurna `3/3`!

### E. Aktivitas Interaktif di Pinggir Jalan Kota
- **🥤 Mesin Penjual Otomatis (`自動販売機`):** Beli `温かいお茶` (`¥140`) atau `牛乳` (`¥160`) sambil belajar `つめた〜い / あたたか〜い`.
- **🪧 Papan Petunjuk Jalan (`駅 · 商店街`):** Baca arah stasiun & aturan sampah lokal (`+10 XP Bahasa`).
- **🌳 Taman & Gerbang Torii (`さくら公園`):** **3 encounter cerita gratis** bergilir bersama **Kenji**, **Obaachan Hana & Kucing Kuil**, serta **(baru v0.7) Aoi-san saat istirahat makan siang** (membuka kosakata `貯金` / tabungan + tips finansial!).
- **🐈 Kucing Oren Jalanan:** Bisa dielus langsung (`+4 Mental` sekali sehari).

---

[← 03 Sistem Bahasa Jepang](./03-sistem-bahasa-jepang.md) · [Indeks Utama](./README.md) · [05 Visual, Audio & Arsitektur →](./05-visual-audio-dan-arsitektur.md)
