# 04 — Atlas Kota 26×18, 13 Interior 2.5D & Panduan 4 Minigame

[← 03 Sistem Bahasa Jepang](./03-sistem-bahasa-jepang.md) · [Indeks Utama](./README.md) · [05 Visual, Audio & Arsitektur →](./05-visual-audio-dan-arsitektur.md)

---

## 1. Atlas Distrik Lingkungan Sakura (`26 × 18` Tile Isometrik)

Saat Raka melangkah keluar dari pintu Apartemen 1K (`さくら荘`), ia langsung memasuki peta distrik **Lingkungan Sakura (`26 × 18`)** yang dapat dieksplorasi bebas dengan **tap/klik jalan (pathfinding A\*)**, **`WASD + E`**, atau tombol **`🗺️ Peta Cepat`** di HUD.

```mermaid
flowchart TB
    Rail["🚆 Rel Kereta Utara (Kereta Komuter 電車 · Tiang Listrik · Palang 踏切)"]
    subgraph Utara["Sisi Utara Jalan Utama"]
        Apt["🏠 Apartemen 1K (さくら荘) + 🥤 Vending Barat"]
        Sta["🚉 Stasiun Sakura (さくら駅)"]
        Kon["🏪 Konbini 24H (割引 Malam!) + 📮 Pos Merah"]
        Hall["🏛️ Balai Kota Sakura (さくら区役所)"]
        Book["📚 Toko Buku Aoyama (本屋)"]
        Post["📮 Kantor Pos Sakura (郵便局)"]
    end
    Road["🛣️ Jalan Raya Utama (2 Arus Kendaraan · 2 Lampu Lalu Lintas · 4 Zebra Cross · 🌉 Jembatan Merah di atas Sungai)"]
    subgraph Selatan1["Sisi Selatan Baris 1 (Jalan Pertokoan)"]
        War["📦 Gudang Sato (物流倉庫)"]
        Lau["🧺 Coin Laundry (コインランドリー)"]
        Caf["☕ Kafe Kissa (喫茶店)"]
        Cli["🏥 Klinik Sakura (クリニック)"]
        Prk["🌳 Taman & Gerbang Torii (さくら公園) + Kenji"]
        Ram["🍜 Kedai Ramen (ラーメン)"]
        Bak["🍞 Toko Roti Pan-ya (パン屋)"]
    end
    subgraph Selatan2["Gang Belakang Selatan (ty=13 · 🌉 Jembatan Kayu Kecil)"]
        Sen["♨️ Pemandian Sento (銭湯) + 🐈 Kucing"]
        Hou["🏡 Rumah Warga / Machiya (Dekoratif) + 🥤 Vending Timur"]
    end

    Rail --- Sta
    Utara --- Road
    Road --- Selatan1
    Selatan1 --- Selatan2
```

### Elemen Lingkungan, Lalu Lintas & Warga Biasa
- **Infrastruktur:** Jalur rel kereta utara + 4 tiang listrik (`電柱`) + 2 palang `踏切`, jalan utama 2 arah dengan 4 *zebra cross*, 2 gang samping utara–selatan, gang belakang selatan batu paving (`ty = 13`), **jembatan merah utama**, dan **jembatan kayu selatan**.
- **Kehidupan Kota Dinamis:** **Kereta komuter hijau-krem**, **2 kendaraan berbeda arah** (kei-van hijau sage ke barat + mobil van pengiriman oranye-krem ke timur), 2 lampu lalu lintas, kelopak sakura / hujan, **10 lampu jalan** + **4 lentera batu kuil**, 3 rumah warga (*machiya*), 2 kucing jalanan, dan **15 pohon** sakura/hijau.
- **NPC Warga Biasa (Tanpa Story):**
  - **7 pejalan kaki** berlalu-lalang di trotoar utama, gang samping, dan gang belakang selatan (dengan variasi mantel, warna rambut, dan tas belanja).
  - **6 NPC penjaga luar** berdiri di depan gedung/sudut jalan (`Satpam` Balai Kota, `Penjaga` Stasiun, `Staf` Konbini, `Koki` Kedai Ramen, `Staf Pos` Kantor Pos, `Warga` Taman).
  - **4 staf tambahan dalam gedung** (`Staf Rak` Konbini, `Perawat` Klinik, `Penjaga Gerbang` Stasiun, `Satpam Balai` Balai Kota).

---

## 2. Daftar Lengkap 13 Interior 2.5D yang Bisa Dimasuki

### A. 8 Lokasi Inti (Terhubung Cerita / Minigame)

| No | Gedung (`location`) | NPC di Dalam | Fungsi Utama |
| :---: | :--- | :--- | :--- |
| **1** | **🏠 Kamar 1K (`room`)** | — *(Pribadi)* | Futon, Meja Belajar/Flashcard, Dapur `自炊`, Papan Catatan, Pintu Keluar |
| **2** | **🏪 Konbini 24H (`konbini`)** | **Kasir** + **Staf Rak** | Rak 6 produk (**Diskon Malam `割引 -30%`**) & kasir ber-timer |
| **3** | **📦 Gudang Sato (`warehouse`)** | **Senpai Sato** | Shift sortir 4 dari 5 label Kanji + Bonus Rank & Streak |
| **4** | **☕ Kafe Kissa (`cafe`)** | **Ibu Tanaka** | Kopi hangat `¥350`, 3 brief freelance, rak majalah |
| **5** | **🏥 Klinik Sakura (`clinic`)** | **Dokter** + **Perawat** | Berobat (`¥1.200` / **`¥500`** dengan `保険証`), bangku tunggu |
| **6** | **🚉 Stasiun Sakura (`station`)** | **Pak Ekiin** + **Penjaga Gerbang** | Kartu IC `切符 ¥500`, peta jalur Tokyo |
| **7** | **🏛️ Balai Kota (`cityhall`)** | **Aoi-san** + **Satpam Balai** | Registrasi Domisili (`住民票`) & Asuransi (`保険証`) + tunjangan `¥2.000` |
| **8** | **🧺 Coin Laundry (`laundry`)** | **Obaachan Hana** | Mesin cuci/pengering animasi (`¥300`) & obrolan hangat |

### B. 5 Gedung Baru v0.8 (Dijaga NPC Biasa — Tanpa Story)

| No | Gedung (`location`) | Penjaga (Tanpa Story) | Interaksi Santai Harian |
| :---: | :--- | :--- | :--- |
| **9** | **📚 Toko Buku Aoyama (`bookstore` · `本屋`)** | **Staf Toko** *(berkacamata)* | Baca rak buku/manga (`+6 XP Bahasa, +4 Mental`) & sapa penjaga |
| **10** | **📮 Kantor Pos Sakura (`postoffice` · `郵便局`)** | **Petugas Pos** *(topi merah)* | Kirim kartu pos ke Ibu (`¥120 → +8 Mental, +5 Bond Ibu`) & cek papan tarif (`+4 XP`) |
| **11** | **🍜 Kedai Ramen Sakura (`ramen` · `ラーメン`)** | **Koki Ramen** *(topi & apron merah)* | Pesan Shoyu Ramen (`¥480 → +65 Kenyang, +12 Mental, +6 Energi`) & baca papan menu (`+4 XP`) |
| **12** | **🍞 Toko Roti Pan-ya (`bakery` · `パン屋`)** | **Penjual Roti** *(apron roti)* | Beli Melonpan hangat (`¥180 → +30 Kenyang, +8 Mental`) & sapa penjual |
| **13** | **♨️ Pemandian Sento (`sento` · `銭湯`)** | **Penjaga Sento** *(meja bandai)* | Berendam air panas bermural Gunung Fuji (`¥450 → +35 Energi, +22 Mental, +14 Sehat`) & sapa penjaga |

---

## 3. Rincian 6 Minigame Interaktif & Aktivitas Jalanan (v0.9)

- **Minigame #1 — Kasir *Konbini* & Diskon Malam (`割引 -30%`):** 6 produk (dengan *flavor text* jenaka anak rantau), stiker kuning otomatis saat blok **🌙 Malam**, dan timer antrean 15 detik.
- **Minigame #2 — Sortir 4 Paket Gudang (Jalur Pekerja):** 4 paket acak dari 5 label (`割れ物注意`, `冷蔵`, `至急`, `天地無用`, `日時指定`) + Bonus Rank, Streak, **Kartu Stempel 3×**, dan **Struk Kertas `レシート`**.
- **Minigame #3 — Susun Brief Klien (Jalur Freelance):** 3 *brief* lokal + Bonus Rank, Streak, dan **Struk Kertas `レシート`**.
- **Minigame #4 — Latihan Flashcard Bahasa Jepang (`日本語練習`):** 3 kartu pertanyaan cepat (`+15–30 XP Bahasa`, buka kosakata baru, `+6 Mental` bila sempurna).
- **Minigame #5 — 🍜 Jam Ramai Kedai Ramen (`ラーメン屋 バイト` · Baru v0.9!):** Kerja sampingan taktil 45 detik (jeda otomatis pada pelanggan pertama) di **Kedai Ramen Sakura**. Rakit pesanan pelanggan dengan **grid 3×2 bahan Jepang** (`醤油`, `味噌`, `卵`, `チャーシュー`, `ネギ`, `海苔`) ke dalam mangkuk visual, *fail-gentle* (*"Ups, coba racik ulang!"* tanpa denda uang), dan diakhiri **Struk Kertas `レシート`** berisi rincian upah dasar, bayaran per mangkuk, tip, & bonus suasana hati tenang!
- **Minigame #6 — 🎨 Racik Warna Tema Jepang (`色作り` · Baru v0.9!):** Aktivitas taktil di **Kafe Kissa** & **Meja Laptop**. Campur 5 botol tinta (maks. 6 tetes) dengan meteran **`Kecocokan %`** *real-time* untuk meracik warna khas Jepang (*Sakura Pink*, *Matcha Hijau*, *Senja Tokyo*)—*fail-gentle* dan memberi upah mini + XP Bahasa.
- **Aktivitas Jalanan & Koleksi Santai:** 2 **Vending Machine** (barat & timur), **Papan Petunjuk Jalan**, **Taman Sakura** (3 encounter), serta **Album 4 Kucing Sakura (`ねこアルバム`)**: **Mikan** (Balai Kota), **Kuro** (Sento), **Mochi** (Toko Buku), dan **Sora** (Stasiun Sakura).

---

[← 03 Sistem Bahasa Jepang](./03-sistem-bahasa-jepang.md) · [Indeks Utama](./README.md) · [05 Visual, Audio & Arsitektur →](./05-visual-audio-dan-arsitektur.md)
