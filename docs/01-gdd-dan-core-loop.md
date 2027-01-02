# 01 — Game Design Document (GDD) & Core Gameplay Loop

[← Kembali ke Indeks Utama](./README.md) · [Lanjut ke Story Bible & NPC →](./02-cerita-npc-dan-ending.md)

---

## 1. Identitas Game (*High Concept*)

| Elemen | Spesifikasi |
| :--- | :--- |
| **Judul** | **Merantau: Hari Pertama di Jepang** *(v0.13)* |
| **Genre** | Isometric 2.5D Cozy Life, Career & Language-Barrier Simulator |
| **Target Pemain** | Pemain kasual & penggemar game *cozy life-sim* (usia 15–35 tahun), khususnya yang tertarik budaya Jepang, pengalaman merantau, atau belajar kosakata Jepang ringan secara kontekstual |
| **Platform** | Web (Browser Desktop & Mobile — responsif untuk kontrol sentuh dan keyboard `WASD + E`) |
| **Durasi Bab 1** | 14 Hari permainan (±30–50 menit per *playthrough*, dengan replayability tinggi lewat **2 jalur karier × 3 Impian Rantau & 6 ending**) |
| **Nuansa (*Tone*)** | **Cozy tapi Realistis** — visual hangat seperti buku cerita, tetapi menyentuh perjuangan nyata: canggung di kasir, berburu stiker diskon malam (`割引`), bingung baca tombol AC, *culture shock* & obrolan sesama perantau Indonesia, *homesick* saat hujan, dan bangganya saat impian rantau terwujud |

---

## 2. Lima Pilar Desain (*Design Pillars*)

1. **Hambatan Bahasa sebagai Gameplay Inti (*Living Through the Language Barrier*)**
   Ketidakpahaman bahasa Jepang dialami langsung oleh pemain di dunia nyata game. Setiap kosakata baru yang dipelajari (kini **70 kosakata Jepang nyata**) — lewat interaksi langsung, Translate HP, **Flashcard**, maupun buku — langsung membuka pemahaman teks di seluruh kota.
2. **Visual & Audio Hangat, Perjuangan Nyata (*Warm Vibes, Real Struggles*)**
   Palet warna krem/kayu/terakota, ilustrasi *hand-drawn*, dan **Cozy Lo-Fi BGM** menciptakan rasa tenang, sementara tagihan sewa mingguan (`家賃`), energi, *homesick*, asuransi kesehatan, dan pilihan antara masak sendiri (`自炊`) vs. makan di luar menjaga realisme hidup merantau.
3. **Dua Jalan Karier × Tiga Impian Rantau (*Career & Personal Life Goal*)**
   Pemain tidak hanya memilih pekerjaan (**Pekerja Shift Gudang** vs. **Freelancer Kreatif**), tetapi juga memilih **Impian Rantau Raka** (*Banggakan Keluarga*, *Warga Fasih Sakura*, atau *Hunian & Karier Mandiri*) yang memberi bonus pasif, target pribadi, dan epilog khusus.
4. **Adaptasi Strategis Waktu & Lingkungan (*Smart Daily Rhythm*)**
   Setiap blok waktu memiliki taktik tersendiri — mulai dari **berburu stiker diskon kuning malam (`割引 -30%`)**, membeli **Sepeda Mamachari** (+45% kecepatan jalan), hingga melengkapi Kamar 1K dengan **10 furnitur & 4 perangkat elektronik** fungsional.
5. **Komunitas Lintas Budaya (*Found Family & Fellow Expats*)**
   Perjalanan merantau tidak dijalani sendirian — Raka menjalin ikatan dengan **6 tokoh berelasi penuh** (*Kenji*, *Senpai Sato / Ibu Tanaka*, *Ibu di Indonesia*, *Obaachan Hana*, *Rina* sang desainer lokal, dan *Mas Dimas* senior perantau Indonesia).

---

## 3. Core Gameplay Loop (3 Ritme Permainan)

```mermaid
flowchart TD
    subgraph Micro["1. Loop Harian (4 Blok Waktu: Pagi - Malam)"]
        A["Bangun di Kamar 1K & Event Pagi (Hari 2-14)"] --> B["Cek 5 Stat HUD, Impian Rantau & Notepad Hari Ini"]
        B --> C["Keluar Pintu ke Kota Kotak 46x33 (19 Interior)"]
        C --> D1["Bekerja: Gudang Sato / Kafe Kissa / Baito Ramen"]
        C --> D2["Belanja & Upgrade: Konbini, Supermarket, Butik, Furnitur, Elektronik, Sepeda"]
        C --> D3["Cerita & Relasi: Balai Kota, Taman, Menara Kantor (Mas Dimas), Butik (Rina)"]
        D1 --> E["Dapat Yen, XP Bahasa, Relasi, Stempel Prestasi & Catatan Jurnal"]
        D2 --> E
        D3 --> E
        E --> F["Pulang Kamar: Masak 自炊, Flashcard, Chat Ponsel, Telepon Ibu, Tidur"]
    end

    subgraph Meso["2. Loop Mingguan (Setiap 7 Hari)"]
        F --> G{"Jatuh Tempo Sewa (Hari 7 & 14)?"}
        G -- "Belum" --> A
        G -- "Ya" --> H["Potong Sewa Kamar 家賃 (¥18.000)"]
        H --> I["Kirim Uang ke Ibu (仕送り) & Upgrade Kamar / Outfit / Sepeda"]
    end

    subgraph Macro["3. Loop Progresi Bab 1 (Hari 1 - 15)"]
        I --> J["Naik Level Bahasa (Lv.0-3), Rank Karier (1-3), 8 Stempel & Impian Rantau"]
        J --> K{"Mencapai Hari 15 / Kondisi Burnout?"}
        K -- "Belum" --> A
        K -- "Ya" --> L["Evaluasi 6 Ending Bercabang & Arsip Buku Harian"]
    end
```

### Struktur 4 Blok Waktu Harian

| Blok Waktu | Jam Tampilan | Suasana Visual | Aktivitas & Strategi Ideal |
| :--- | :---: | :--- | :--- |
| **🌅 Pagi** | `08.00` | Cahaya keemasan, berkas sinar matahari masuk jendela | Event cerita harian, sarapan / masak `自炊`, berangkat shift gudang atau ke Balai Kota |
| **☀️ Siang** | `13.00` | Langit cerah terang, suasana kota ramai | Proyek freelance di Kafe Kissa, temui Mas Dimas di Menara Kantor, belanja Supermarket/Butik |
| **🌇 Sore** | `17.30` | Langit jingga senja, lampu jalan & jendela mulai menyala | Jalan santai di Taman Sakura (5 *encounter* warga), cuci baju di Coin Laundry, Baito Ramen |
| **🌙 Malam** | `21.00` | Langit biru tua berbintang, lampu jalan berpendar hangat | **Berburu Diskon Malam `割引 -30%` di Konbini**, latihan Flashcard bahasa, telepon Ibu, tidur |

---

## 4. Sistem Inti & Ekspansi Konsep (v0.7 – v0.13)

### 4.1 Sistem Impian Rantau Raka (*Life Goal* — Baru v0.13!)
Bersamaan dengan pemilihan Jalur Karier di Hari 1, pemain memilih **Impian Utama Merantau** yang membentuk gaya bermain & membuka **Ending Spesial Impian Terwujud**:

| Impian Rantau | Target Pencapaian Bab 1 | Bonus Pasif Harian |
| :--- | :--- | :--- |
| **💌 Banggakan Keluarga (`keluarga`)** | Kirim `仕送り` ke Ibu minimal **`¥6.000`** & Bond Ibu **`≥ 80`** | `+4 Mental` ekstra setiap menelepon atau mengirim uang ke Ibu |
| **🗣️ Warga Fasih Sakura (`bahasa`)** | Kuasai minimal **`35` kosakata**, Domisili Balai Kota aktif, & akrab dengan Kenji/Hana/Rina (`≥ 45`) | `+3 XP Bahasa` ekstra setiap belajar mandiri, flashcard, atau event cerita |
| **🏠 Hunian & Karier Mandiri (`mandiri`)** | Pasang minimal **`4` furnitur/elektronik** di Kamar 1K, capai **Rank 3 Karier**, & saldo akhir **`≥ ¥22.000`** | `+¥250` bonus ekstra setiap menyelesaikan pekerjaan atau baito |

### 4.2 Sistem 8 Stempel Pencapaian Perantau (*Milestones* — Baru v0.13!)
Dapat dipantau langsung lewat tab **`🏆 Prestasi`** di dalam **Buku Harian (`📔 Jurnal`)**:
1. **🏠 Lolos Sewa Pertama (`家賃突破`)** — Membayar tagihan sewa minggu pertama tepat waktu.
2. **🏛️ Resmi Warga Sakura (`さくら区民`)** — Mendaftar Domisili (`住民票`) & Asuransi (`保険証`) di Balai Kota.
3. **📖 Penakluk 25 Kosakata (`日本語マスター`)** — Menguasai minimal 25 dari 70 kosakata Jepang.
4. **🍳 Koki Anak Rantau (`自炊デビュー`)** — Memasak resep mandiri (`自炊`) di dapur Kamar 1K.
5. **🛋️ Kamar 1K Rasa Rumah (`マイホーム感`)** — Memasang minimal 3 furnitur/elektronik di kamar.
6. **🚲 Gaya Anak Tokyo (`東京スタイル`)** — Mengoleksi outfit baru di Butik atau Sepeda Mamachari.
7. **🤝 Sahabat Lingkungan Sakura (`地域の友達`)** — Akrab dengan Kenji, Obaachan Hana, Rina, atau Mas Dimas (`≥ 45`).
8. **🐾 Sahabat 4 Kucing Sakura (`ねこアルバム`)** — Menemui dan mengelus seluruh 4 kucing Sakura.

### 4.3 Sistem Jenjang Karier 3 Tingkat & Bonus Streak
Bekerja secara konsisten tidak lagi statis—reputasi Raka bertumbuh nyata di lingkungan kerja:

| Tingkat | Syarat Total Kerja | Gelar Jalur Pekerja | Gelar Jalur Freelance | Bonus Bayaran / Hari |
| :---: | :---: | :--- | :--- | :---: |
| **Rank 1** | `0 – 2` kali kerja | `新人` · Pemagang Baru | `駆け出し` · Desainer Pemula | `+¥0` |
| **Rank 2** | `3 – 5` kali kerja | `頼れるスタッフ` · Staf Andal | `常連デザイナー` · Klien Tetap Lokal | `+¥600` (Pekerja) / `+¥700` (Freelance) |
| **Rank 3** | `≥ 6` kali kerja | `シフトリーダー` · Koordinator Shift | `信頼クリエイター` · Kreator Rekomendasi | `+¥1.200` (Pekerja) / `+¥1.400` (Freelance) |

- **Bonus Streak Konsistensi:** Jika bekerja berturut-turut (`workStreak ≥ 2`), pemain memperoleh tambahan **`+¥250 × min(streak, 4)`** (maksimal `+¥1.000`) dan `+2` ekstra Bond Mentor sebagai apresiasi kedisiplinan kerja Jepang.

### 4.4 Sistem Diskon Malam (`割引 -30%`), Masak Mandiri (`自炊`) & Buku Harian (`日記`)
- **Diskon Stiker Kuning Malam (`割引 -30%`):** Saat mengunjungi **Konbini 24H** pada blok **🌙 Malam (`21.00`)**, makanan siap saji & bahan segar otomatis diskon 30%.
- **Masak Mandiri (`自炊`):** Kombinasikan sayur & telur di Dapur Mini (plus bonus **Rice Cooker Jepang** dari Toko Elektronik!) untuk pemulihan Kenyang, Sehat, & Mental tertinggi.
- **Buku Harian (`日記`), Album Kucing (`ねこアルバム`) & Tab Prestasi (`🏆`):** Seluruh momen cerita, pertemuan 6 NPC, 4 kucing, dan 8 stempel prestasi terekam rapi di Jurnal.

---

## 5. Sistem 5 Stat Inti (HUD Kiri Atas)

| Stat | Ikon | Mekanisme Penurunan | Cara Memulihkan | Risiko Jika Kritis |
| :--- | :---: | :--- | :--- | :--- |
| **Lapar (*Hunger*)** | Onigiri | Turun `-10` tiap ganti blok waktu, `-14` saat tidur, `-22..-24` saat kerja | Makan item Konbini atau masak **Resep `自炊`** di Dapur Mini (`+45..60`) | Jika `<25%` saat tidur, mengurangi Mental & Kesehatan |
| **Energi (*Energy*)** | Petir | Turun `-15` belajar, `-10` latihan flashcard, `-30..-34` kerja | Tidur di Futon (`+70`), rebahan (`+25`), kopi Kafe (`+12`), vending machine (`+10..12`) | Tidak bisa kerja jika `<25%` atau belajar jika `<10%` |
| **Mental (*Spirit*)** | Senyum | Turun saat pakai Translate HP (`-2..-4`), telat jawab kasir (`-4`), hari hujan, atau salah tugas | Telepon Ibu (`+18`), masak `自炊` (`+12`), kirim uang (`+16`), Coin Laundry (`+16`), Taman (`+12..18`), Festival Lentera, elus kucing (`+4`) | Jika `≤5%` saat berganti hari → memicu *Ending Burnout* |
| **Kesehatan (*Health*)** | Hati | Turun jika sering makan mi instan (`-5`), kelaparan saat tidur (`-8`), atau salah pencet AC dingin | Masak `自炊` (`+14`), Coin Laundry (`+10`), teh hangat, atau berobat di Klinik Sakura (`+45`) | Jika `≤5%` saat berganti hari → memicu *Ending Burnout* |
| **Bahasa Jepang (XP)** | Balon JP | Tidak pernah turun (progres permanen `0–350 XP`) | **Latihan Flashcard (`+15..30 XP`)**, belajar di meja, minigame kerja, kasir *konbini*, stasiun, Balai Kota, event harian | Menentukan level pemahaman teks (`Lv.0–Lv.3`) & syarat *Ending* |

---

## 6. Ekonomi Yen (`¥`) & Keseimbangan Finansial

| Kategori | Item / Sumber | Nominal (`¥`) | Catatan Balancing |
| :--- | :--- | :---: | :--- |
| **Modal Awal** | Tabungan kedatangan Hari 1 | `¥14.500` | Cukup untuk 2–3 hari makan, memotivasi segera bekerja untuk sewa Hari 7 |
| **Tunjangan** | Registrasi Domisili di Balai Kota (`区役所`) | `+¥2.000` | Sekali seumur hidup, sekaligus membuka diskon Klinik |
| **Pendapatan Pekerja** | Shift Gudang Sato (+Bonus Rank & Streak) | `+¥3.000 – ¥7.400` / hari | Dasar `¥3.000–5.200` + Rank hingga `+¥1.200` + Streak hingga `+¥1.000` |
| **Pendapatan Freelance** | Proyek Brief Klien (+Bonus Rank & Streak) | `+¥2.520 – ¥8.400` / hari | Dasar hingga `¥6.000` + Rank hingga `+¥1.400` + Streak hingga `+¥1.000` |
| **Kewajiban Sewa** | Tagihan Mingguan Kamar 1K (`家賃`) | `-¥18.000` / 7 hari | Dipotong otomatis setelah Hari 7 dan Hari 14; gagal bayar → *Ending Burnout* |
| **Kirim ke Keluarga** | Kiriman Uang ke Ibu (`仕送り`) | `-¥3.000` / kirim | Meningkatkan Mental, Bond Ibu, dan syarat *Secret Ending* |
| **Konsumsi & Jasa** | Konbini (Normal / **Diskon Malam `-30%`**) · Telur (`¥220`) · Laundry (`¥300`) | `-¥98 – ¥580` | Belanja malam + masak `自炊` jadi strategi hemat paling realistis |
| **Layanan Medis** | Berobat di Klinik Sakura (`クリニック`) | `-¥1.200` (atau `-¥500`) | Diskon **58%** setelah mengurus Kartu Asuransi (`保険証`) di Balai Kota |
| **Transportasi** | Kartu IC Kereta (`切符`) di Stasiun Sakura | `-¥500` | Sekali beli, tercatat di Jurnal Misi Bab 1 |
| **Dekorasi Kamar** | Lampu Meja / Tanaman Monstera / Poster Tokyo | `-¥1.800 – ¥2.500` | Langsung tampil di kamar isometrik & memberi bonus pasif harian |

---

## 7. Skalabilitas Modular (*Country Pack Architecture*)

Data konten Jepang terpisah penuh di `src/packs/jp/` (`vocab.ts`, `scenarios.ts`, `storyEvents.ts`, `townMap.ts`, `interiors.ts`). Dengan pemisahan ini, seluruh sistem baru v0.7 (Jenjang Karier, Diskon Malam, Resep Masak, Flashcard Bahasa, dan Buku Harian) bekerja generik untuk **Episode Negara Baru** di masa depan (mis. `src/packs/kr/` untuk Korea Selatan atau `src/packs/de/` untuk Jerman).

---

[← Kembali ke Indeks Utama](./README.md) · [Lanjut ke 02 — Story Bible, NPC & Ending →](./02-cerita-npc-dan-ending.md)
