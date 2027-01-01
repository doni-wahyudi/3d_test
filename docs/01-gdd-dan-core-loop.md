# 01 — Game Design Document (GDD) & Core Gameplay Loop

[← Kembali ke Indeks Utama](./README.md) · [Lanjut ke Story Bible & NPC →](./02-cerita-npc-dan-ending.md)

---

## 1. Identitas Game (*High Concept*)

| Elemen | Spesifikasi |
| :--- | :--- |
| **Judul** | **Merantau: Hari Pertama di Jepang** *(v0.7)* |
| **Genre** | Isometric 2.5D Cozy Life, Career & Language-Barrier Simulator |
| **Target Pemain** | Pemain kasual & penggemar game *cozy life-sim* (usia 15–35 tahun), khususnya yang tertarik budaya Jepang, pengalaman merantau, atau belajar kosakata Jepang ringan secara kontekstual |
| **Platform** | Web (Browser Desktop & Mobile — responsif untuk kontrol sentuh dan keyboard `WASD + E`) |
| **Durasi Bab 1** | 14 Hari permainan (±30–50 menit per *playthrough*, dengan replayability tinggi lewat 2 jalur karier & 5 ending) |
| **Nuansa (*Tone*)** | **Cozy tapi Realistis** — visual hangat seperti buku cerita, tetapi menyentuh perjuangan nyata: canggung di kasir, berburu stiker diskon malam (`割引`), bingung baca tombol AC, *homesick* saat hujan, dan bangganya saat naik jenjang karier |

---

## 2. Empat Pilar Desain (*Design Pillars*)

1. **Hambatan Bahasa sebagai Gameplay Inti (*Living Through the Language Barrier*)**
   Ketidakpahaman bahasa Jepang dialami langsung oleh pemain di dunia nyata game. Setiap kosakata baru yang dipelajari—baik lewat pengalaman langsung, Translate HP, maupun **Minigame Flashcard (`日本語練習`)**—langsung membuka pemahaman teks di seluruh kota.
2. **Visual & Audio Hangat, Perjuangan Nyata (*Warm Vibes, Real Struggles*)**
   Palet warna krem/kayu/terakota, ilustrasi *hand-drawn*, dan **Cozy Lo-Fi BGM** menciptakan rasa tenang, sementara tagihan sewa mingguan (`家賃`), energi, *homesick*, asuransi kesehatan, dan pilihan antara masak sendiri (`自炊`) vs. makan instan menjaga realisme hidup merantau.
3. **Dua Jalan Merantau dengan Progresi Karier Nyata (*Pekerja vs. Freelance*)**
   Pemain membangun reputasi dari nol hingga level senior (**Jenjang Karier 3 Tingkat + Bonus Streak**), baik sebagai **Pekerja Shift Gudang** maupun **Freelancer Kreatif**.
4. **Adaptasi Strategis Waktu & Lingkungan (*Smart Daily Rhythm*)**
   Setiap blok waktu memiliki taktik tersendiri—termasuk ritual ikonik perantau di Jepang: **berburu stiker diskon kuning malam (`割引 -30%`)** di *Konbini* pada blok waktu Malam!

---

## 3. Core Gameplay Loop (3 Ritme Permainan)

```mermaid
flowchart TD
    subgraph Micro["1. Loop Harian (4 Blok Waktu: Pagi - Malam)"]
        A["Bangun di Kamar 1K & Event Pagi (Hari 2-14)"] --> B["Cek 5 Stat HUD, Jenjang Karier & Jurnal Misi"]
        B --> C["Keluar Pintu ke Kota Tokyo (20x15)"]
        C --> D1["Bekerja: Gudang Sato / Kafe Kissa (+Jenjang & Streak)"]
        C --> D2["Kebutuhan: Konbini (Diskon Malam 割引) / Laundry / Klinik"]
        C --> D3["Adaptasi: Balai Kota / Stasiun / Taman & 4 NPC"]
        D1 --> E["Dapat Yen, XP Bahasa, Relasi & Catatan Buku Harian"]
        D2 --> E
        D3 --> E
        E --> F["Pulang Kamar: Masak 自炊, Latihan Flashcard, Telepon Ibu, Tidur"]
    end

    subgraph Meso["2. Loop Mingguan (Setiap 7 Hari)"]
        F --> G{"Jatuh Tempo Sewa (Hari 7 & 14)?"}
        G -- "Belum" --> A
        G -- "Ya" --> H["Potong Sewa Kamar 家賃 (¥18.000)"]
        H --> I["Kirim Uang ke Ibu (仕送り) & Beli Dekorasi Kamar"]
    end

    subgraph Macro["3. Loop Progresi Bab 1 (Hari 1 - 15)"]
        I --> J["Naik Level Bahasa (Lv.0-3), Rank Karier (1-3) & Relasi"]
        J --> K{"Mencapai Hari 15 / Kondisi Burnout?"}
        K -- "Belum" --> A
        K -- "Ya" --> L["Evaluasi 5 Ending Bercabang & Arsip Buku Harian"]
    end
```

### Struktur 4 Blok Waktu Harian

| Blok Waktu | Jam Tampilan | Suasana Visual | Aktivitas & Strategi Ideal |
| :--- | :---: | :--- | :--- |
| **🌅 Pagi** | `08.00` | Cahaya keemasan, berkas sinar matahari masuk jendela | Event cerita harian, sarapan / masak `自炊`, berangkat shift gudang atau ke Balai Kota |
| **☀️ Siang** | `13.00` | Langit cerah terang, suasana kota ramai | Proyek freelance di Kafe Kissa, ke Stasiun Sakura, belanja bahan segar |
| **🌇 Sore** | `17.30` | Langit jingga senja, lampu jalan & jendela mulai menyala | Jalan santai di Taman Sakura bersama Kenji/Aoi-san, cuci baju di Coin Laundry |
| **🌙 Malam** | `21.00` | Langit biru tua berbintang, lampu jalan berpendar hangat | **Berburu Diskon Malam `割引 -30%` di Konbini**, latihan Flashcard bahasa, telepon Ibu, tidur |

---

## 4. Sistem Baru v0.7 (*Adaptasi & Progresi Hidup*)

### 4.1 Sistem Jenjang Karier 3 Tingkat & Bonus Streak
Bekerja secara konsisten tidak lagi statis—reputasi Raka bertumbuh nyata di lingkungan kerja:

| Tingkat | Syarat Total Kerja | Gelar Jalur Pekerja | Gelar Jalur Freelance | Bonus Bayaran / Hari |
| :---: | :---: | :--- | :--- | :---: |
| **Rank 1** | `0 – 2` kali kerja | `新人` · Pemagang Baru | `駆け出し` · Desainer Pemula | `+¥0` |
| **Rank 2** | `3 – 5` kali kerja | `頼れるスタッフ` · Staf Andal | `常連デザイナー` · Klien Tetap Lokal | `+¥600` (Pekerja) / `+¥700` (Freelance) |
| **Rank 3** | `≥ 6` kali kerja | `シフトリーダー` · Koordinator Shift | `信頼クリエイター` · Kreator Rekomendasi | `+¥1.200` (Pekerja) / `+¥1.400` (Freelance) |

- **Bonus Streak Konsistensi:** Jika bekerja berturut-turut (`workStreak ≥ 2`), pemain memperoleh tambahan **`+¥250 × min(streak, 4)`** (maksimal `+¥1.000`) dan `+2` ekstra Bond Mentor sebagai apresiasi kedisiplinan kerja Jepang.

### 4.2 Sistem Diskon Stiker Kuning Malam *Konbini* (`割引 -30%`)
- Saat pemain mengunjungi **Konbini 24H** pada blok waktu **🌙 Malam (`21.00`)**, sistem otomatis menempelkan **Stiker Diskon Kuning (`割引 -30%`)** pada produk makanan siap saji & bahan segar (`おにぎり`, `お弁当`, `野菜セット`, `卵`).
- Selain menghemat Yen secara signifikan di tanggal tua, interaksi ini otomatis mengenalkan kosakata **`割引 / 半額` (*Waribiki / Hangaku*)** yang sangat berguna di Jepang nyata.

### 4.3 Sistem Masak Mandiri Nusantara–Jepang (`自炊 / Jisui`)
Di **Dapur Mini Kamar 1K**, selain memakan item satuan, pemain kini bisa meracik **Masakan Rantau Hangat (`自炊`)** dari kombinasi bahan belanja:
- **🍳 Nasi Telur Kecap & Sayur Rantau (`自炊`)**: Menggunakan `1× 野菜セット (Sayur)` + `1× 卵 (Telur)` → **`+60 Kenyang`, `+14 Kesehatan`, `+12 Mental`**, dan membuka kosakata `自炊` + `卵`!
- **🍲 Sup Sayur Hangat (`野菜スープ`)**: Menggunakan `1× 野菜セット` → `+45 Kenyang, +10 Kesehatan, +4 Mental`.

### 4.4 Sistem Buku Harian Perjalanan (`日記 / Nikki`)
Setiap peristiwa penting—mulai dari hari pertama tiba, memilih jalur karier, keputusan di event cerita harian, mendaftar di Balai Kota, naik Rank Karier, hingga mengirim uang pertama ke Ibu—otomatis tercatat kronologis dalam **Buku Harian Raka** (dapat dibuka dari HUD maupun Papan Catatan).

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
