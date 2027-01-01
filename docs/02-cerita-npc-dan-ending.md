# 02 — Story Bible, Profil NPC & Peta 5 Ending

[← 01 GDD & Core Loop](./01-gdd-dan-core-loop.md) · [Indeks Utama](./README.md) · [03 Sistem Bahasa Jepang →](./03-sistem-bahasa-jepang.md)

---

## 1. Protagonis & Prolog (3 Adegan Ilustrasi)

### Profil Tokoh Utama
- **Nama:** **Raka** (laki-laki Indonesia, awal 20-an)
- **Penampilan:** Rambut cokelat gelap pendek rapi, jaket kasual *sage-olive* di atas kaus krem, celana *navy*, membawa koper merah besar.
- **Latar Belakang:** Berangkat merantau ke pinggiran Tokyo (**Lingkungan Sakura**) dengan tabungan terbatas (`¥14.500`), tekad mandiri, dan kemampuan bahasa Jepang masih di level nol (`Lv.0`). Sepanjang perjalanan, Raka menulis catatan harian pribadi (**Buku Harian `日記`**) untuk mengenang setiap langkah adaptasinya.

### Rangkaian Prolog (*Cutscene* Pembuka)
1. **Slide 1 — *Koper Berat, Bahasa Nol* (`ようこそ日本へ`)**
   Raka tiba di stasiun kedatangan Jepang sambil menarik koper merahnya, memandang papan petunjuk elektronik berbahasa Jepang yang terasa seperti teka-teki.
2. **Slide 2 — *Kamar 1K yang Sempit tapi Hangat* (`家賃 · 燃えるゴミ`)**
   Memperkenalkan kamar sewa pertamanya di **Apartemen Sakura-sou (`さくら荘`)**: futon tipis, meja lipat, *rice cooker*, dan lembaran tagihan sewa (`家賃`) serta jadwal sampah (`燃えるゴミ`).
3. **Slide 3 — *Pelan-Pelan Mengerti Dunia Baru* (`すみません · 頑張ってね`)**
   Momen pertama di *konbini* saat Raka menatap ponselnya dengan canggung di depan kasir yang tersenyum ramah—menegaskan tema bahwa setiap kosakata yang ia pahami akan membuka pintu kehidupan baru.

---

## 2. Dua Jalur Storyline Utama & Jenjang Karier

Di Hari 1, pemain memilih jalan hidup awal Raka (dan tetap bisa berpindah jalur kapan saja melalui Laptop di kamar atau saat mengunjungi Gudang/Kafe):

| Dimensi | 📦 Jalur A: Pekerja (*Shift Gudang Logistik*) | 💻 Jalur B: Freelance (*Kreatif & Desain*) |
| :--- | :--- | :--- |
| **Lokasi Utama** | **Gudang Logistik Sato (`物流倉庫`)** | **Kafe Kissa Tanaka (`喫茶店`)** & Laptop Kamar |
| **Mentor Utama** | **Senpai Sato** (Kepala Gudang) | **Ibu Tanaka** (Pemilik Kafe & Klien Lokal) |
| **Jenjang Karier (v0.7)** | `新人` Pemagang → `頼れるスタッフ` Staf Andal → `シフトリーダー` Koordinator Shift | `駆け出し` Pemula → `常連デザイナー` Klien Tetap → `信頼クリエイター` Kreator Rekomendasi |
| **Tantangan Bahasa** | Membaca 5 stiker paket Kanji cepat (`割れ物注意`, `冷蔵`, `至急`, `天地無用`, `日時指定`) & etika tim (`確認`, `申し訳ありません`) | Memahami 3 *brief* desain (`シンプル`, `明るい色`, `和風デザイン`, `おすすめ`, `丁寧`, `見積もり`, `修正`) |
| **Konflik Tengah (Hari 10)** | **Salah Kirim & Tanggung Jawab Tim** — rekan baru hampir salah taruh paket pendingin; belajar etika `確認` (cek ulang) & `申し訳ありません` | **Permintaan Revisi Mendadak** — klien minta revisi larut malam; belajar negosiasi sopan `見積もり` (estimasi biaya) & jadwal |
| **Event Puncak (Hari 11)** | *Kepercayaan Baru dari Senpai* — ditawari tanggung jawab shift kilat berbonus `¥3.500` | *Rekomendasi Klien Lokal* — poster kafe dipuji & dikenalkan ke pemilik Toko Buku Aoyama (`¥4.000`) |

---

## 3. Profil Lengkap 7 NPC Berkarakter (4 NPC dengan Skor Relasi Penuh)

| NPC | Peran & Lokasi | Kepribadian & Peran Cerita | Mekanik Relasi / Manfaat |
| :--- | :--- | :--- | :--- |
| **🧑🏻 Kenji** | Tetangga Kamar 202 · sering nongkrong di **Taman Sakura (`さくら公園`)** | Ramah, santai, sahabat pertama Raka di Jepang. Mengajari pilah sampah (`燃えるゴミ`), rahasia **diskon malam Konbini (`割引`)**, dan mengajak ke Festival Lentera | **Bond Kenji (`0–100`)** — memulihkan Mental, syarat *Secret Ending* (`≥45`) |
| **👨🏻 Senpai Sato** | Kepala Gudang · di dalam **Gudang Logistik (`物流倉庫`)** | Awalnya tegas dan sibuk, tetapi sangat menghargai pekerja yang teliti, jujur saat ada kesalahan (`確認`), dan konsisten menjaga streak kerja | **Bond Mentor (Jalur Pekerja)** — evaluasi shift, Event Hari 10 & 11, syarat *Ending Bintang Karier* (`≥65`) |
| **👩🏻 Ibu Tanaka** | Pemilik Kafe · di dalam **Kafe Kissa (`喫茶店`)** | Hangat, menyukai desain rapi (`丁寧`), menjadi klien lokal pertama Raka dan jembatan ke pemilik Toko Buku Aoyama | **Bond Mentor (Jalur Freelance)** — menyajikan kopi hangat (`¥350`), Event Hari 10 & 11, syarat *Ending Bintang Karier* (`≥65`) |
| **❤️ Ibu (Indonesia)** | Keluarga di kampung halaman · lewat **Ponsel** | Sumber kekuatan emosional Raka. Mengirim pesan penyemangat, terharu saat menerima `仕送り`, dan menulis surat refleksi di Hari 14 | **Bond Ibu (`0–100`)** — telepon harian (`+18 Mental`), kirim uang (`¥3.000`), syarat *Secret Ending* |
| **👵🏻 Obaachan Hana** | Nenek warga senior · di **Coin Laundry (`コインランドリー`)** & **Taman** | Keibuan, panitia Festival Lentera Sakura, suka berbagi permen yuzu; simbol penerimaan komunitas lokal terhadap perantau | **Bond Obaachan Hana (`0–100`, Baru v0.7!)** — obrolan hangat di Coin Laundry, Event Hari 9 & Hari 12 (Festival Lentera) |
| **👩🏻‍💼 Aoi-san** | Staf Kependudukan · di **Balai Kota (`さくら区役所`)** & **Taman** *(Baru v0.7)* | Sabar menghadapi warga asing baru, membantu pendaftaran domisili & kartu asuransi, dan memberi tips menabung (`貯金`) saat bertemu di taman | Membuka **Domisili (`住民票`)**, **Tunjangan Adaptasi (`+¥2.000`)**, **Kartu Asuransi (`保険証`)**, & *encounter* Taman #3 |
| **👮🏻 Pak Ekiin** | Petugas Stasiun · di dalam **Stasiun Sakura (`さくら駅`)** | Sigap, sopan, selalu siap menunjuk arah `出口` (Pintu Keluar) dan menjelaskan penggunaan Kartu IC | Membantu adaptasi transportasi umum, hadir di Event Hari 6 (*Pengalaman Pertama di Stasiun*) |

*Selain 7 NPC bernama di atas, lingkungan kota juga dihuni oleh **Kasir Konbini**, **Dokter Klinik Sakura**, **3 warga pejalan kaki lokal**, dan **Kucing Oren Jalanan**.*

---

## 4. Kronologi Lengkap 15 Event Cerita Harian (Bab 1: Hari 1–14)

Kini **hampir setiap hari Bab 1** memiliki momen cerita emosional yang mengalir mulus dan tercatat otomatis ke **Buku Harian Raka (`日記`)**:

| Hari | Judul Event | Tokoh / Pemicu | Kosakata Kunci | Ringkasan Konflik & Pilihan Pemain |
| :---: | :--- | :--- | :--- | :--- |
| **2** | **Misteri Tombol Remote AC** | Remote AC Kamar 1K | `冷房` · `暖房` | Kamar dingin, tombol hanya Kanji. Pilih matahari oranye (`暖房`) untuk hangat atau salah pencet salju (`冷房`). |
| **3** | **Pelajaran Pilah Sampah Jepang** | Kenji (Kamar 202) | `燃えるゴミ` · `ありがとう` | Hampir salah buang sampah campuran; Kenji menolong & membuka persahabatan pertama. |
| **4** | **Surat Panggilan Balai Kota** | Amplop Kotak Pos | `区役所` · `住民票` · `保険証` | Menerima surat resmi wajib lapor alamat & asuransi kesehatan; membuka misi Balai Kota. |
| **5** | **Hujan Deras & Rindu Rumah** | Hari Hujan Pertama | `大丈夫ですか？` | Jendela basah memicu *homesick* berat. *Video call* Ibu untuk pulih atau ubah rindu jadi semangat belajar. |
| **6** | **Pengalaman Pertama di Stasiun** | Pak Ekiin (Stasiun) | `電車` · `乗り換え` · `出口` | Bingung di stasiun ramai; belajar papan kuning pintu keluar dan berani bertanya ke petugas. |
| **7** | **Rahasia Stiker Kuning Malam** *(Baru v0.7)* | Kenji (Menjelang Sewa 1) | `割引` · `自炊` · `卵` | Menjelang jatuh tempo sewa minggu pertama, Kenji membocorkan rahasia **Diskon Malam Konbini (`割引 -30%`)** & tips masak sendiri (`自炊`)! |
| **8** | **Sewa Pertama Lunas & Kirim Kabar** | Evaluasi Minggu 1 | `仕送り` | Sewa minggu pertama beres! Pilih kirim `¥3.000` pertama ke Ibu atau simpan dulu untuk dana darurat. |
| **9** | **Baju Basah & Obrolan Coin Laundry** | Obaachan Hana | `洗濯` · `乾燥` | Hujan membuat baju tak kering; di Coin Laundry, Raka sadar mulai lancar memahami warga lokal. |
| **10** | **Salah Kirim & Tanggung Jawab Tim** *(Pekerja · Baru v0.7)* | Senpai Sato | `確認` · `申し訳ありません` | Rekan pemagang hampir salah menaruh paket dingin; pilih berani mengingatkan dengan sopan (`確認`) atau membantu mengecek ulang diam-diam. |
| **10** | **Revisi Larut Malam & Negosiasi** *(Freelance · Baru v0.7)* | Klien Lokal | `見積もり` · `修正お願いします` | Klien minta tambahan desain di luar *brief* awal; belajar mengajukan `見積もり` (biaya tambahan sopan) atau kerjakan demi portofolio. |
| **11** | **Kepercayaan Baru dari Senpai** *(Pekerja)* | Senpai Sato | `お疲れ様です` · `至急` | Dipercaya mengurus kiriman kilat khusus (`+¥3.500`) berkat ketelitian membaca stiker Kanji. |
| **11** | **Rekomendasi Klien Lokal** *(Freelance)* | Ibu Tanaka | `シンプル` · `ありがとう` | Poster kafe Raka dipuji & direkomendasikan ke pemilik Toko Buku Aoyama (`+¥4.000`). |
| **12** | **Festival Lentera Lingkungan Sakura** *(Baru v0.7)* | Obaachan Hana & Kenji | `祭り` · `友達` | Diminta membantu memasang lentera kertas festival kecil lingkungan Sakura—Raka dipanggil **`友達` (sahabat)** oleh warga setempat! |
| **13** | **Makan Malam Perayaan Kecil** | Kenji & Mentor | `乾杯！` · `ただいま` | Bersulang teh oolong bersama merayakan perjuangan 2 minggu; kata *"Tadaima"* kini terasa tulus. |
| **14** | **Surat Balasan Ibu & Halaman Terakhir** *(Baru v0.7)* | Ibu & Buku Harian (`日記`) | `日記` · `未来` | Malam terakhir menjelang evaluasi Hari 15; membaca pesan penuh haru dari Ibu dan menentukan tekad masa depan (`未来`). |

---

## 5. Jurnal Misi Bab 1 & Buku Harian (`日記`)

### Jurnal Misi Bab 1 (*Quest Tracker* di Papan Kamar)
1. **Daftar Domisili (`住民票`) & Kartu Asuransi (`保険証`)** di Balai Kota Sakura.
2. **Buat Kartu IC Kereta (`切符`)** di Stasiun Sakura (`¥500`).
3. **Kumpulkan minimal 20 kosakata Jepang nyata** di Buku Catatan Kosakata.
4. **Kirim uang pertama (`仕送り` minimal `¥3.000`)** untuk Ibu di Indonesia.
5. **Bangun keakraban dengan Kenji (`Bond ≥ 45`)** & warga Sakura.
6. **Capai minimal Rank 2 Karier** (`≥ 3×` bekerja di Gudang / proyek Freelance).

### Buku Harian Perjalanan (`日記 / Nikki` — Baru v0.7)
Dapat dibuka kapan saja lewat tombol **`📔 Jurnal`** di HUD bawah. Menampilkan garis waktu kenangan pribadi Raka (hari, judul momen, dan kutipan singkat) yang bertambah otomatis setiap kali Raka mengambil keputusan cerita, naik jenjang karier, atau mencapai tonggak adaptasi baru.

---

## 6. Peta 5 Ending Bercabang (Evaluasi Hari 15 / Burnout)

```mermaid
flowchart LR
    Eval["Evaluasi Akhir Bab 1 (Hari 15)"] --> E0{"Bahasa >= 160 XP, Saldo >= ¥18.000, Domisili Aktif, Kenji >= 45, & Kirim Ibu >= ¥3.000?"}
    E0 -- "Ya" --> S["🌸🏠 Secret Ending: Rumah Kedua di Lingkungan Sakura"]
    E0 -- "Tidak" --> EC{"Rank Karier 3 (>=6x kerja), Bond Mentor >= 65 & Saldo >= ¥20.000?"}
    EC -- "Ya" --> C["🌟 Ending Karier: Bintang Baru di Jalur Pilihan"]
    EC -- "Tidak" --> E1{"Bahasa >= 130 XP & Saldo >= ¥15.000?"}
    E1 -- "Ya" --> M["🌸 Ending 1: Mandiri di Negeri Sakura"]
    E1 -- "Tidak" --> P["✈️ Ending 2: Bertahan & Membawa Pengalaman Berharga"]
    Burn["Mental <= 5% / Sehat <= 5% / Gagal Bayar Sewa 家賃"] --> B["🌧️ Ending 3: Pulang Lebih Awal untuk Mengisi Ulang Tenaga"]
```

- **🌸🏠 Secret Ending — *Rumah Kedua di Lingkungan Sakura*:** Puncak tertinggi Bab 1—Raka diterima utuh sebagai bagian keluarga besar Sakura (warga resmi, bahasa fasih, finansial sehat, kirim uang ke Ibu, dan akrab dengan warga sekitar).
- **🌟 Ending Spesial Karier — *Bintang Baru di Jalur Pilihan* *(Baru v0.7)*:** Diraih jika Raka menembus **Rank 3 Karier** dan meraih kepercayaan penuh dari Senpai Sato (ditawari kontrak tetap) atau Ibu Tanaka (banjir pesanan desain dari pertokoan Sakura).
- **🌸 Ending 1 — *Mandiri di Negeri Sakura*:** Berhasil stabil secara bahasa dan keuangan untuk melangkah ke apartemen lebih besar di Bab 2.
- **✈️ Ending 2 — *Bertahan & Membawa Pengalaman Berharga*:** Berhasil melewati 14 hari penuh perjuangan meski masih perlu mengasah bahasa dan tabungan.
- **🌧️ Ending 3 — *Pulang Lebih Awal*:** Terjadi jika gagal membayar sewa mingguan atau mengalami *burnout* parah—disampaikan secara empatik beserta opsi *Lanjut Eksplorasi Bebas* atau *Main Ulang*.

---

[← 01 GDD & Core Loop](./01-gdd-dan-core-loop.md) · [Indeks Utama](./README.md) · [03 Sistem Bahasa Jepang →](./03-sistem-bahasa-jepang.md)
