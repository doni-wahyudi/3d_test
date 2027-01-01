# 03 — Sistem Hambatan Bahasa Jepang & Katalog 60 Kosakata

[← 02 Story Bible & NPC](./02-cerita-npc-dan-ending.md) · [Indeks Utama](./README.md) · [04 Atlas Kota & Minigame →](./04-dunia-kota-dan-minigame.md)

---

## 1. Cara Kerja Mekanik Hambatan Bahasa (*Language Comprehension System*)

Sistem ini membuat pemain merasakan pengalaman nyata hidup di Jepang sekaligus melatih ingatan kosakata secara menyenangkan:

1. **Belum Dipahami (`Unknown`):** Teks di rak *konbini*, stiker paket, *brief* klien, papan jalan, atau dialog NPC tampil dalam **bahasa Jepang asli** dengan sorotan oranye putus-putus (`温めますか？`) + **petunjuk konteks visual**.
2. **Menggunakan Translate HP:** Pemain selalu punya pilihan mengetuk tombol **📱 Translate HP** saat bingung. Harganya realistis—sedikit menurunkan **Mental (`-2` hingga `-4`)** karena rasa canggung—tetapi kata tersebut **langsung terbuka artinya dan tersimpan permanen** ke Buku Catatan Kosakata.
3. **Sudah Dipahami (`Known`):** Setelah tercatat di Buku Kosakata (atau saat Level Bahasa pemain mencapai batas `minLevelAuto`), kata itu otomatis tampil hijau lembut beserta **Romaji & arti Bahasa Indonesia** di seluruh penjuru game.
4. **Latihan Aktif — Minigame Flashcard (`日本語練習` · Baru v0.7):** Di **Meja Belajar** maupun langsung dari **Buku Kosakata**, pemain dapat menjalankan **Latihan Kilat 3 Soal** yang menguji pengenalan arti kosakata Jepang (prioritas kata yang belum/baru ditemui) untuk meraih `+15–30 XP Bahasa`, membuka 1–2 kosakata baru, dan bonus `+6 Mental` bila meraih skor sempurna!

### 4 Tingkat Pemahaman Bahasa (`bahasaXp: 0–350`)

| Level | Rentang XP | Gelar | Pengalaman Pemain di Layar |
| :---: | :---: | :--- | :--- |
| **Lv. 0** | `0 – 49 XP` | **Nol (Baru Tiba)** | Hampir seluruh teks tampil bahasa Jepang asli; bergantung pada konteks visual & Translate HP |
| **Lv. 1** | `50 – 129 XP` | **Survival (Kata Harian)** | Kata benda dasar *konbini*, makanan, diskon (`割引`), sewa (`家賃`), dan sapaan pendek otomatis terbaca |
| **Lv. 2** | `130 – 229 XP` | **Percakapan Dasar** | Pertanyaan kasir, stiker gudang, *brief* klien, papan stasiun, dan istilah Balai Kota terbaca utuh |
| **Lv. 3** | `230 – 350 XP` | **Mandiri & Profesional** | Seluruh 60 kosakata Bab 1 (termasuk istilah khusus seperti `天地無用`, `日時指定`, `見積もり`, `申し訳ありません`) dipahami penuh |

---

## 2. Katalog Lengkap 60 Kosakata Jepang Nyata (`src/packs/jp/vocab.ts`)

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
