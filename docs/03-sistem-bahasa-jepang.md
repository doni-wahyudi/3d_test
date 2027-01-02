# 03 — Sistem Belajar Bahasa Jepang (v0.14): Hiragana→Katakana→Kanji, 2 Kata Bertahap & Flashcard

[← 02 Story Bible & NPC](./02-cerita-npc-dan-ending.md) · [Indeks Utama](./README.md) · [04 Atlas Kota & Minigame →](./04-dunia-kota-dan-minigame.md)

---

## 1. Kurikulum Aksara Berjenjang & Pemasukan Kosakata Bertahap (Baru v0.14)

Agar ramah bagi pemain yang benar-benar mulai dari **nol pemahaman bahasa Jepang**, sistem belajar bahasa dirancang dalam 3 mekanik terpadu:

### A. Task Berjenjang Belajar Aksara: **1. Hiragana → 2. Katakana → 3. Kanji Dasar** (`src/packs/jp/scriptCurriculum.ts`)
- Muncul langsung sebagai **Task utama di Notepad "Hari ini"**, **Jurnal Misi Papan Catatan**, **Meja Belajar**, dan tab **`🔤 Kurikulum Aksara`** di modal **📖 Kosakata**:
  1. **Tahap 1 — ひらがな Hiragana (Terbuka Hari 1):** 3 pelajaran (Vokal & Sapaan Pagi, Baris S-T Sopan Santun, Pesan Makanan & Ungkapan Hangat) dengan kartu mnemonik + kuis cepat 3 soal.
  2. **Tahap 2 — カタカナ Katakana (Terbuka setelah Hiragana lulus):** 3 pelajaran (Papan Konbini & Kopi, Kedai Ramen & Kasir, Desain & Kartu Tokyo).
  3. **Tahap 3 — 漢字 Kanji Dasar (Terbuka setelah Katakana lulus):** 3 pelajaran (Papan Kota & Stasiun, Hidup Hemat & Apartemen, Kerja & Impian).

### B. Pemasukan Kosakata Perlahan: **2 Kata per Interaksi dengan Arti di Dalam Kurung** (`src/engine/languageSystem.ts`)
- Di setiap interaksi (toko, gedung, NPC, cerita, papan jalan, vending machine, balai kota, kafe, dll.), sistem otomatis menampilkan strip **"🗣️ Kosakata Interaksi Ini (2 Kata Bertahap)"**:
  - **Fase Belajar (Kemunculan 1/3 & 2/3):** Tampil bersama bacaan & **arti di dalam kurung**, contoh: `いらっしゃいませ (Irasshaimase — Selamat datang!)` `[Baru! 1/3]`.
  - **Fase Hafal (Muncul ≥ 3× atau ditandai `✅ Sudah Ingat!` di Flashcard):** **Arti di dalam kurung otomatis dihilangkan** (`いらっしゃいませ` `[✓ Hafal · Arti Disembunyikan]`), dan pada interaksi berikutnya sistem otomatis **bergeser mengenalkan 2 kata baru lainnya** sesuai tahap aksara aktif pemain (Hiragana dulu → Katakana → Kanji).

### C. Flashcard Review Interaktif (`🃏 Flashcard Review`)
- Dapat dibuka langsung dari tombol **`🃏 Review Flashcard`** pada setiap interaksi, maupun dari tab **`🃏 Flashcard Review`** di modal **📖 Kosakata** (4 deck: *2 Kata Interaksi Terakhir*, *Perlu Review*, *Tahap Aksara Aktif*, *Ulangi Sudah Hafal*).
- Pemain melihat sisi depan kartu → klik **`🔄 Balik Kartu`** untuk melihat Romaji & arti → pilih:
  - **`🤔 Masih Lupa`**: arti dalam kurung tetap tampil membantu pada interaksi selanjutnya.
  - **`✅ Sudah Ingat! (+7 XP)`**: kata langsung lulus jadi `✓ Hafal`, arti dalam kurung disembunyikan, dan game pindah mengenalkan kata baru!

### 4 Tingkat Pemahaman Bahasa (`bahasaXp: 0–350`)

| Level | Rentang XP | Gelar | Pengalaman Pemain di Layar |
| :---: | :---: | :--- | :--- |
| **Lv. 0** | `0 – 49 XP` | **Nol (Baru Tiba)** | Belajar **Hiragana** dulu + 2 kata baru berarti dalam kurung tiap interaksi |
| **Lv. 1** | `50 – 129 XP` | **Survival (Kata Harian)** | Mulai lancar Hiragana & **Katakana** (Konbini, kafe, menu, diskon `割引`, sewa `家賃`) |
| **Lv. 2** | `130 – 229 XP` | **Percakapan Dasar** | Transisi ke **Kanji Dasar** — kasir, gudang, brief klien, stasiun, dan Balai Kota terbaca utuh |
| **Lv. 3** | `230 – 350 XP` | **Mandiri & Profesional** | Seluruh **80 kosakata Bab 1** dikuasai, banyak arti dalam kurung hilang alami seiring kemahiran pemain |

---

## 2. Katalog Lengkap 80 Kosakata Jepang Nyata (`src/packs/jp/vocab.ts`)

> *(Termasuk 10 kosakata dasar Hiragana & Katakana baru di v0.14: `おはようございます`, `こんにちは`, `おねがいします`, `いらっしゃいませ`, `いただきます`, `コンビニ`, `コーヒー`, `ラーメン`, `レジ`, `サイズ` + 7 kosakata cerita v0.13: `敬語`, `タメ口`, `助かりました`, `夢`, `ビザ更新`, `写真`, `おいしい！`)*

### A. Kategori Konbini, Makanan & Diskon (13 Kata)

| No | ID | Bahasa Jepang | Romaji | Arti (Indonesia) | Auto Lv | Sumber Utama |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- |
| 1 | `atatamemasuka` | 温めますか？ | Atatamemasu ka? | Mau dipanaskan (di microwave)? | Lv.2 | Kasir Konbini |
| 2 | `fukuro` | 袋いりますか？ | Fukuro irimasu ka? | Perlu kantong plastik? (¥5) | Lv.2 | Kasir Konbini |
| 3 | `ohashi` | お箸いりますか？ | Ohashi irimasu ka? | Perlu sumpit sekali pakai? | Lv.2 | Kasir Konbini |
| 4 | `point_card` | ポイントカード | Pointo Kaado | Kartu poin / member minimarket | Lv.2 | Kasir Konbini |
| 5 | `onigiri` | おにぎり (鮭) | Onigiri (Sake) | Nasi kepal isi ikan salmon | Lv.1 | Rak Konbini |
| 6 | `bento` | お弁当 | Obentou | Nasi kotak lengkap | Lv.1 | Rak Konbini |
| 7 | `gyuunyuu` | 牛乳 | Gyuunyuu | Susu sapi segar | Lv.1 | Vending Machine |
| 8 | `ramen_instan` | カップ麺 | Kappu-men | Mi gelas instan | Lv.1 | Rak Konbini |
| 9 | `yasai` | 野菜セット | Yasai Setto | Paket sayur & bahan masak | Lv.1 | Rak Konbini |
| 10 | `ocha` | 温かいお茶 | Atatakai Ocha | Teh hijau hangat dalam botol | Lv.1 | Konbini, Vending, Taman |
| 11 | `tsumetai` | つめた〜い / あたたか〜い | Tsumetai / Atatakai | Minuman Dingin (biru) / Hangat (merah) | Lv.1 | Vending Machine |
| 12 | `waribiki` *(v0.7)* | 割引 / 半額 | Waribiki / Hangaku | Diskon harga / Setengah harga (stiker kuning malam) | Lv.1 | Konbini Malam & Hari 7 |
| 13 | `tamago` *(v0.7)* | 卵 | Tamago | Telur ayam (bahan masak hemat) | Lv.1 | Rak Konbini & Dapur `自炊` |

### B. Kategori Kamar & Kehidupan Rumah (11 Kata)

| No | ID | Bahasa Jepang | Romaji | Arti (Indonesia) | Auto Lv | Sumber Utama |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- |
| 14 | `yachin` | 家賃 | Yachin | Uang sewa kamar apartemen | Lv.1 | Papan Dinding & Hari 7/14 |
| 15 | `gomi` | 燃えるゴミ | Moeru Gomi | Sampah yang bisa dibakar (Senin & Kamis) | Lv.2 | Hari 3 (Kenji) & Papan Jalan |
| 16 | `reibou` | 冷房 | Reibou | Mode AC Pendingin (Cool) | Lv.2 | Event Hari 2 (Remote AC) |
| 17 | `danbou` | 暖房 | Danbou | Mode AC Penghangat Ruangan (Heat) | Lv.2 | Event Hari 2 (Remote AC) |
| 18 | `shiokuri` | 仕送り | Shiokuri | Kiriman uang ke keluarga di kampung | Lv.2 | Hari 8 & Ponsel |
| 19 | `sentaku` | 洗濯 | Sentaku | Mencuci pakaian | Lv.1 | Coin Laundry & Hari 9 |
| 20 | `kansou` | 乾燥 | Kansou | Mengeringkan pakaian (Dryer) | Lv.2 | Coin Laundry & Hari 9 |
| 21 | `tadaima` | ただいま | Tadaima | Aku pulang! | Lv.1 | Coin Laundry & Hari 13 |
| 22 | `jisui` *(v0.7)* | 自炊 | Jisui | Memasak sendiri di rumah (hemat & sehat) | Lv.1 | Dapur Mini & Hari 7 |
| 23 | `nikki` *(v0.7)* | 日記 | Nikki | Buku harian / Catatan perjalanan | Lv.1 | Buku Harian & Hari 14 |
| 24 | `chokin` *(v0.7)* | 貯金 | Chokin | Tabungan uang | Lv.2 | Encounter Taman (Aoi-san) |

### C. Kategori Kerja — Jalur Pekerja & Freelance (17 Kata)

| No | ID | Bahasa Jepang | Romaji | Arti (Indonesia) | Auto Lv | Sumber Utama |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- |
| 25 | `otsukaresama` | お疲れ様です | Otsukaresama desu | Terima kasih atas kerja kerasnya hari ini | Lv.2 | Akhir Shift & Taman |
| 26 | `waremono` | 割れ物注意 | Waremono Chuui | Hati-hati barang mudah pecah | Lv.2 | Sortir Gudang Sato |
| 27 | `reizou` | 冷蔵 | Reizou | Simpan di ruang pendingin / kulkas | Lv.2 | Sortir Gudang Sato |
| 28 | `shikyuu` | 至急 | Shikyuu | Sangat Mendesak / Kirim Kilat! | Lv.2 | Sortir Gudang & Hari 11 |
| 29 | `tenchimuyou` | 天地無用 | Tenchi Muyou | Jangan Dibalik (Sisi Atas di Atas) | Lv.3 | Sortir Gudang Sato |
| 30 | `nichiji` *(v0.7)* | 日時指定 | Nichiji Shitei | Pengiriman terjadwal (tanggal & jam khusus) | Lv.3 | Sortir Gudang Sato |
| 31 | `shinjin` *(v0.7)* | 新人 | Shinjin | Pegawai baru / Pemagang | Lv.1 | Jenjang Karier Pekerja |
| 32 | `kakunin` *(v0.7)* | 確認 | Kakunin | Pengecekan ulang / Konfirmasi teliti | Lv.2 | Event Hari 10 (Pekerja) |
| 33 | `moushiwake` *(v0.7)* | 申し訳ありません | Moushiwake arimasen | Mohon maaf sebesar-besarnya (sangat sopan) | Lv.3 | Event Hari 10 (Pekerja) |
| 34 | `shimekiri` | 締め切り | Shimekiri | Tenggat waktu / Deadline proyek | Lv.2 | Brief Klien Freelance |
| 35 | `shuusei` | 修正お願いします | Shuusei onegaishimasu | Mohon dilakukan revisi / perbaikan | Lv.2 | Brief Klien & Hari 10 |
| 36 | `akarui_iro` | 明るい色 | Akarui iro | Warna cerah & hangat | Lv.2 | Brief Klien Freelance |
| 37 | `wafuu` | 和風デザイン | Wafuu Dezain | Gaya desain tradisional Jepang | Lv.2 | Brief Klien & Majalah Kafe |
| 38 | `shinpuru` | シンプル | Shinpuru | Minimalis & sederhana (*Simple*) | Lv.1 | Brief Klien, Majalah, Hari 11 |
| 39 | `mitsumori` *(v0.7)* | 見積もり | Mitsumori | Estimasi biaya / Penawaran proyek | Lv.3 | Event Hari 10 (Freelance) |
| 40 | `osusume` *(v0.7)* | おすすめ | Osusume | Rekomendasi / Pilihan favorit | Lv.1 | Brief Toko Buku Aoyama |
| 41 | `teinei` *(v0.7)* | 丁寧 | Teinei | Rapi, teliti, & penuh perhatian | Lv.2 | Brief Toko Buku Aoyama |

### D. Kategori Kota, Stasiun, Balai Kota, Klinik & Pergaulan (19 Kata)

| No | ID | Bahasa Jepang | Romaji | Arti (Indonesia) | Auto Lv | Sumber Utama |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- |
| 42 | `sumimasen` | すみません | Sumimasen | Permisi / Maaf | Lv.1 | Kosakata awal Hari 1 |
| 43 | `ganbatte` | 頑張ってね | Ganbatte ne | Semangat ya! | Lv.1 | Pesan Kenji & Taman |
| 44 | `arigatou` | ありがとうございます | Arigatou gozaimasu | Terima kasih banyak (sopan) | Lv.1 | Taman, Kafe, Coin Laundry |
| 45 | `daijoubu` | 大丈夫ですか？ | Daijoubu desu ka? | Apakah kamu baik-baik saja? | Lv.1 | Hari 5 (Hujan), Klinik, Taman |
| 46 | `kusuri` | 食後に飲む薬 | Shokugo ni nomu kusuri | Obat yang diminum sesudah makan | Lv.2 | Klinik Sakura |
| 47 | `jidouhanbaiki` | 自動販売機 | Jidouhanbaiki | Mesin penjual minuman otomatis | Lv.2 | Vending Machine Kota |
| 48 | `eki` | 駅 · 商店街 | Eki · Shoutengai | Stasiun Kereta · Jalan Pertokoan | Lv.2 | Papan Petunjuk Jalan |
| 49 | `kuyakusho` | 区役所 | Kuyakusho | Balai Kota / Kantor Kecamatan | Lv.2 | Balai Kota & Hari 4 |
| 50 | `juminhyo` | 住民票 | Juuminhyou | Surat Keterangan Domisili / Alamat | Lv.2 | Loket Aoi-san & Hari 4 |
| 51 | `hokensho` | 保険証 | Hokenshou | Kartu Asuransi Kesehatan Nasional | Lv.2 | Loket Aoi-san & Hari 4 |
| 52 | `kippu` | 切符 / ICカード | Kippu / IC Kaado | Tiket Kereta / Kartu Elektronik | Lv.1 | Mesin Tiket Stasiun Sakura |
| 53 | `deguchi` | 出口 | Deguchi | Pintu Keluar (Stasiun / Gedung) | Lv.1 | Peta Stasiun & Hari 6 |
| 54 | `norikae` | 乗り換え | Norikae | Transit / Pindah Jalur Kereta | Lv.2 | Peta Stasiun & Hari 6 |
| 55 | `densha` | 電車 | Densha | Kereta Listrik Komuter | Lv.1 | Stasiun & Hari 6 |
| 56 | `fumikiri` | 踏切 | Fumikiri | Palang Perlintasan Kereta Api | Lv.2 | Peta Stasiun Sakura |
| 57 | `kampai` | 乾杯！ | Kanpai! | Bersulang! (Ucapan perayaan) | Lv.1 | Event Hari 13 (Perayaan) |
| 58 | `matsuri` *(v0.7)* | 祭り | Matsuri | Festival rakyat tradisional Jepang | Lv.1 | Event Hari 12 (Festival Lentera) |
| 59 | `tomodachi` *(v0.7)* | 友達 | Tomodachi | Teman / Sahabat | Lv.1 | Event Hari 12 (Kenji & Hana) |
| 60 | `mirai` *(v0.7)* | 未来 | Mirai | Masa depan & harapan | Lv.2 | Event Hari 14 (Surat Ibu) |

---

[← 02 Story Bible & NPC](./02-cerita-npc-dan-ending.md) · [Indeks Utama](./README.md) · [04 Atlas Kota & Minigame →](./04-dunia-kota-dan-minigame.md)
