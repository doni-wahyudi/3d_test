# 06 — Riset Referensi Gameplay, Interaksi Hangat & Mini-Game

[← 05 Visual, Audio & Arsitektur](./05-visual-audio-dan-arsitektur.md) · [Indeks Utama](./README.md)

> **Sumber Riset:** Observasi langsung & *playthrough* Hari 1–2 pada **[Mengejar Mimpi Simulator](https://snowy-resonance-9c74.muhammadrais681.workers.dev/)** *(referensi utama yang diberikan user)*
> **Tujuan Dokumen:** Menjadi **acuan desain praktis** untuk menyempurnakan **Merantau: Hari Pertama di Jepang** agar memiliki **gameplay yang ringan**, **interaksi yang hangat & manusiawi**, serta **mini-game yang seru tanpa membuat pemain stres**.

---

## 1. Mengapa Game Referensi Terasa Sangat Ringan & Memikat?

**Mengejar Mimpi Simulator** (*"Bantu Maya merantau, cari kerja, dan bangun rumah untuk Ibu"*) berhasil membuat pemain langsung betah karena menerapkan prinsip: **ringan di aturan, kaya di kehangatan cerita dan detail kecil**.

### 5 Rahasia Desain Utama yang Bisa Ditiru

1. **Progressive Disclosure (Munculkan UI Bertahap)**
   - Di awal Hari 1, layar **hampir kosong dari bar & angka**—pemain hanya melihat kamar dan petunjuk langkah pertama (`Lewati latihan` tersedia).
   - Elemen HUD terbuka satu per satu saat relevan: Koper → *Uang*, rasa lapar → *5 Stat*, tas → *Tas*, sore → *Kalender/Jam*, Hari 2 → *Dock Bawah & Papan Tugas*.
   - **Dampaknya:** Pemain baru tidak pernah merasa kewalahan oleh puluhan tombol.
2. **Fail-Gentle (Kegagalan yang Ramah & Lucu)**
   - Hampir tidak ada *game over* keras atau hukuman menyakitkan saat bermain mini-game.
   - Salah menyajikan pesanan warung hanya menampilkan *"Ups"* halus tanpa memotong uang. Waktu habis di *Tata letak* poster tetap membayar penuh (`Rp20.000`) agar progres karier tidak pernah *soft-lock*.
3. **Zero-Friction Navigation (`Antar ke sana`)**
   - Peta kota bergambar punya filter kategori (`Semua`, `Rumah`, `Kerja`, `Makan`, `Belanja`, `Baju`, `Santai`) dan estimasi jalan (`± 7 detik jalan kaki`).
   - Mengetuk **`🚶 Antar ke sana`** otomatis menuntun Maya keluar gedung, berjalan di jalan kota, dan masuk tepat ke tujuan.
   - Ada **kompas penunjuk tepi layar** (mis. `🏠 Kos Maya`) dan **transparansi bangunan/rak (*occlusion transparency*)** saat karakter berjalan di belakangnya.
4. **Konfirmasi Inline Tanpa Popup Menakutkan**
   - Menekan `Mulai dari awal` tidak memunculkan dialog *Are you sure?*, melainkan tombolnya sendiri berubah lembut menjadi **`Ketuk lagi, simpanan lama hilang`**.
5. **Satu Janji Emosional yang Jelas**
   - Tidak ada pilihan pembuatan karakter yang rumit. Prolog 4 slide singkat langsung menanamkan alasan emosional yang kuat: **bangun rumah di tepi danau untuk Ibu**—bahkan dari kamar kos sempit dengan modal awal pas-pasan.

---

## 2. Bedah Layar, HUD & Ritme Permainan

### A. Layar Judul (*Landing Page*)
- **Ilustrasi Utama:** *"Teras Maya"* — nuansa senja hangat, Maya duduk di tangga memeluk kucing loreng, lengkap dengan *hotspot* tak terlihat **`Elus si loreng`** yang memunculkan hati **`♥♥♥`**.
- **Di Bawah Lipatan (*Below the Fold*):** *"Buku cerita Maya"* berisi kartu Polaroid bertempelin *washi-tape* (`01 / 06` s.d. `05 / 06`) yang menceritakan bab kehidupan Maya.
- **Kontrol Ringkas:** Tombol utama **`Lanjutkan`** (menampilkan ringkasan progres: *`Hari 1, kamar kos, Rp200.000`*), **`Mulai dari awal`**, **`Buka cerita Maya`**, tombol **`Musik`**, dan menu **`Lainnya`** (*Cara main*, *Kode simpanan* + ekspor berkas, *Beri masukan*, *Layar penuh*).

### B. Tata Letak HUD yang Sangat Bersih

| Posisi | Elemen HUD | Mengapa Efektif |
| :--- | :--- | :--- |
| **Kiri Atas** | Polaroid potret (`Hari 1`), tag uang (`Rp200.000`), toast **`💾 Tersimpan`**, & **5 lingkaran radial stat** (Lapar, Energi, Mood/Sosial, Sehat, Kebersihan) | Hemat ruang & tidak penuh teks; stat kritis berdenyut + menampilkan tips singkat (*"Mandi di rumah, gratis..."*). |
| **Tengah Atas** | Pill misi aktif ringkas (`⭐ Bantu Bu Ratna`) / toast selesai hijau (`✓ Selesai`) | Pemain selalu tahu 1 tujuan berikutnya tanpa membuka menu. |
| **Kanan Atas** | `[ ]` Layar penuh, `⚙` Pengaturan, **Kalender meja sobek** (`☀️ Selasa 06.01`), & **notepad spiral `Hari ini`** (maks. 3 baris yang bisa diklik untuk auto-walk!) | Pengingat harian terasa seperti catatan nyata & langsung bisa diklik. |
| **Kanan Bawah** | 5 ikon kotak berjahit kain: **`Tas`**, **`Lemari`**, **`Ponsel`** *(titik merah)*, **`Peta`**, **`Dekor`** *(hanya muncul di rumah)* | Konsisten, mudah dijangkau jempol di mobile. |
| **Di Atas Dock** | Pill aksi kontekstual saat dekat objek: `💧 Mandi [E]`, `🛒 Belanja di kasir [E]`, `💗 Bicara dengan Bu Ratna [E]` | Tidak perlu menebak tombol apa yang bisa ditekan. |

### C. Ritme Waktu & Ketegangan Mingguan
- Jam berjalan santai saat eksplorasi (mis. `06.01 → 09.22`), **berhenti otomatis** saat tutorial/dialog/mini-game berlangsung.
- Aksi penting melompatkan waktu dengan jelas (*Mandi*, *Makan*, *Kerja 1–2 jam*).
- **Tagihan Senin:** Tekanan ekonomi ringan namun konsisten setiap hari Senin (sewa + listrik + paket data + kiriman Ibu).

---

## 3. Rahasia Interaksi Hangat & Gaya Bahasa (*Micro-Writing*)

Dialog dibuat **pendek (1–2 kalimat)**, berirama *typewriter* (ketuk 1× percepat, ketuk 2× lanjut), dengan perpaduan **kehangatan keluarga**, **humor sehari-hari**, dan **sentuhan realitas anak rantau**.

| Momen / Tokoh | Contoh Kutipan di Game Referensi | Pelajaran Penulisan |
| :--- | :--- | :--- |
| **Surat Ibu di Koper** | *"Di amplop ini ada Rp200.000... Ibu juga bungkuskan rendang. Dimakan hari ini ya, jangan ditunda."* | Hangat, spesifik, langsung menyentuh emosi tanpa melodrama panjang. |
| **Telepon Ibu Harian** | *"Tetangga tanya kamu kerja apa. Ibu jawab, anak saya kerjanya bikin gambar bagus di kota."* | Reaktif terhadap pilihan karier pemain & membuat dunia terasa hidup. |
| **Grup Keluarga Besar** | *"Kapan nikah? Sepupumu yang umur 19 sudah punya ruko."* → **`Balas stiker`** (*"Stikernya bapak bapak minum kopi. Diplomatis."*) | Humor ringan yang sangat *relatable* dengan pilihan balasan lucu. |
| **Bu Ratna (Ibu Kos)** | *"Hmm. Ya sudah, saya sudah janji mau pasang."* *(saat poster 0 bintang)* | Karakter terasa manusiawi, kocak, tapi tetap suportif. |
| **Mbak Sinta (HR/Tes)** | *"Kamu sudah punya selera, tapi tanganmu belum terlatih. Coba lagi kapan saja, saya tunggu."* | Kegagalan terasa menyemangati, bukan memarahi. |
| **Item Minimarket** | *Pakan kucing Rp6.000:* *"Untuk yang di jalan. Bukan untukmu, walau akhir bulan."* | *Flavor text* 1 kalimat pendek bisa bikin pemain tersenyum sendiri. |
| **Monolog Batin Maya** | *"Nggak ngapa ngapain dari tadi, kok tetap capek, ya."* | Muncul sebagai pill gelap di kiri bawah saat *idle* — karakter terasa punya nyawa. |
| **Mimpi & Kalender Pagi** | `02.19`: *"Semalam Maya mimpi semua klien langsung setuju. Dia bangun karena curiga."* / *"Harinya baru, kaus kakinya masih yang kemarin."* | Transisi hari terasa seperti membaca komik harian yang bikin ketagihan. |

---

## 4. Bedah Lengkap 4 Mini-Game + Belanja Interaktif

Semua mini-game berdurasi singkat (**30–83 detik**), penuh interaksi **sentuh/klik visual langsung** (bukan sekadar tombol pilihan teks), dan punya **umpan balik yang *juicy***:

| Mini-Game | Durasi & Mekanik Utama | Sentuhan *Juicy* & *Fail-Gentle* | Hadiah & Daya Tarik |
| :--- | :--- | :--- | :--- |
| **1. Warung Jam Ramai** *(Kerja Sampingan)* | `42–45 dtk` — Antrean pelanggan dengan ikon pesanan (1–3 item) & bar kesabaran hijau→merah. Klik bahan di grid 3×2 (**Nasi, Telur, Ayam, Sayur, Sambal, Kerupuk**) ke `Piring kosong`, lalu klik pelanggan. | Timer berhenti saat pelanggan pertama (*guided*). Salah piring hanya memunculkan *"Ups"* halus tanpa denda uang. | **Struk kertas bergerigi** berisi rincian upah dasar, per piring, `Tip`, & bonus *Mood tenang* + keakraban. |
| **2. Tata Letak Poster** *(Quest Awal / Desainer)* | `~83 dtk` — Kolase grid `6×6` di atas alas meja desain. Susun 5 potongan poster sesuai 1 syarat klien (*"Judul harus menempel di tepi kiri."*). | Jika waktu habis tetap diberi cap **`BELUM PAS`** dengan efek kilau + komentar lucu, **tetap dibayar penuh** agar tidak *soft-lock*. | Membangun rasa memiliki karya (poster benar-benar dipajang di mading kos!). |
| **3. Meracik Warna** *(Tes Masuk Studio)* | `~80 dtk` — Campur **3 warna target** memakai 5 ember cat (**Merah, Kuning, Biru, Putih, Hitam**) ke mangkuk 8 tetes. Ada indikator lingkaran **`Kemiripan (%)`** *real-time*. | Begitu mencapai **`100%`**, muncul *"Pas! Serahkan"*. Gagal hanya `-5 Energi` dengan ajakan coba lagi kapan saja. | Sangat taktil, seru diulang, langsung memberi rasa *"aku benar-benar meracik sesuatu"*. |
| **4. Sortir Barang Bekas** *(Loak Berkah)* | `~60 dtk` — Sortir cepat **12 barang bekas** ke 3 peti warna (**Perabot, Elektronik, Hiasan**) lengkap dengan komentar jenaka Pak Umar pada tiap barang. | Benar memunculkan *"Sip!"*. Ringan (`-10 Energi`), selalu menjamin upah dasar + bonus bila selesai semua. | Fitur retensi cerdas: **`Barang gratis: 1 dari 3 kunjungan`** (tiap 3 shift dapat 1 furnitur gratis!). |
| **Belanja Fisik** *(Minimarket 24 & Loak)* | Katalog 2 halaman dengan ikon/penanda kegunaan bahan (mis. *Beras → rice cooker*) + showroom barang yang menampilkan ikon stat melayang di atas furnitur. | Feedback melayang `-Rp8.000` instan; deskripsi kocak membuat belanja terasa menyenangkan. | Memacu pemain membeli perabot/peralatan baru untuk membuka resep & aktivitas. |

---

## 5. Sistem Retensi & *Cozy Polish* Lainnya

- **5 Jalur Karier Unik** (*Desainer, Kreator Konten, Akuntan, HR, Dekorator Interior*) dengan skema bayaran berbeda dan bebas pindah lewat `Ponsel`.
- **5 Tingkat Kelas Online** (*Video gratis → Kelas kilat → Kelas reguler → Bootcamp → Kelas ahli* setelah beli laptop).
- **Tangga Hunian + Bonus `Nyaman`:** Dari *Kamar kos* sampai *Rumah di tepi danau*; menata furnitur menaikkan skor `Nyaman` yang memberi bonus bayaran kerja hingga **+15%**.
- **Sistem Gaya Hidup Ringan:** *Kebersihan kamar* (`%` debu), *Lemari Maya* (5 slot baju dengan atribut *Rapi / Hangat / Berani*), dan `NantiAja` (*paylater* 4 Senin dengan bunga +12%).
- **3 Koleksi Jangka Panjang yang Hangat:**
  - **`Rencana Maya`** (checklist 20 langkah + progres bab `Matahari 0/7`).
  - **`Album kucing`** (6 kucing kampung dengan petunjuk jam & lokasi untuk ditemui dan diberi makan!).
  - **`Karya di kota`** (galeri poster/desain milik pemain yang benar-benar terpajang di kota!).
- **Kontrol Audio 3 Jalur Terpisah:** Slider mandiri untuk **`Musik`**, **`Suasana`** (*ambience*), dan **`Efek dan suara orang`**.

---

## 6. Perbandingan & Rekomendasi Penerapan ke *Merantau: Hari Pertama di Jepang*

Identitas kuat **Merantau: Hari Pertama di Jepang** sudah sangat solid (hambatan bahasa Jepang 60 kosakata, kota Sakura `26 × 18` dengan 13 interior & warga biasa, Diskon Malam `割引`, resep `自炊`, serta Buku Harian `日記`). Agar nuansanya makin **ringan, hangat, dan *fun*** seperti referensi di atas, berikut perbandingan dan prioritas pengembangannya:

| Aspek | Mengejar Mimpi Simulator (Referensi) | Merantau Jepang (v0.8 Saat Ini) | Peluang Peningkatan untuk Merantau |
| :--- | :--- | :--- | :--- |
| **Gaya Interaksi Mini-Game** | Sangat visual & taktil (merakit piring nasi 3×2, mencampur cat 8 tetes, drag/grid poster, 3 peti warna) | Berbasis tombol pilihan/kartu teks (`Konbini`, `Sortir 4 paket`, `Brief 3 spec`, `Flashcard`) | **P1:** Ubah & tambah mini-game visual langsung! Misal: **Rakit Pesanan Bento/Ramen** (grid 3×2 bahan!), **Sortir 12 Paket Cepat** dengan 3 peti warna & komentar kocak Sato, atau **Tata Stiker Diskon Malam Konbini**! |
| **Kehangatan & Humor Ringan** | Monolog batin *idle*, *flavor text* lucu di setiap barang, *Grup Keluarga Besar*, & mimpi lucu tiap pagi | Event harian kuat & emosional, namun minim monolog batin *idle* & *flavor text* kocak | **P1:** Tambahkan **monolog batin Raka** di kiri bawah saat *idle*, **balasan lucu di Ponsel** (mis. *Grup Alumni / Keluarga*), **mimpi malam** singkat, & *caption* kocak di item *Konbini* / *Toko Buku*. |
| **Rasa Ramah Kegagalan (*Fail-Gentle*)** | Struk kertas bergerigi yang lucu, cap `BELUM PAS` hangat, tetap dibayar pada quest awal | Sudah cukup ramah (antrean kasir habis tetap lanjut), belum ada struk visual & toast `"Mantap!"/"Ups"` | **P2:** Gunakan **kartu Struk Jepang (`レシート`)** di akhir shift kerja/belanja & efek partikel halus saat berhasil. |
| **Navigasi & *Zero Friction*** | `Antar ke sana` dari peta lintas gedung, kompas tepi layar, *occlusion transparency*, & *notepad* klik-jalan | Sudah ada `Peta Cepat` & pathfinding A\*, tapi belum ada auto-masuk gedung & kompas tepi | **P2:** Tambahkan **kompas penunjuk tepi layar** (mis. arah ke Balai Kota/Kamar) dan fitur **auto-walk dari dalam gedung ke gedung tujuan** serta **notepad ringkas `Hari ini`** di bawah kalender. |
| **Koleksi Santai & Retensi** | `Album kucing` (6 kucing), `Karya di kota`, hadiah `1 barang gratis tiap 3 shift` | Buku Kosakata (60 kata), Jurnal Misi, Buku Harian (`日記`), & 2 kucing jalanan | **P2:** Kembangkan 2 kucing jalanan menjadi **`Album Kucing Sakura` (6 kucing)** dengan pakan kucing `キャットフード` + hadiah **1 item/dekorasi gratis tiap 3 kunjungan Coin Laundry/Gudang**! |
| **Audio & Konfirmasi UX** | 3 slider audio mandiri (*Musik, Suasana, SFX*) & tombol reset *inline* *"Ketuk lagi"* | 2 tombol toggle (*BGM* & *SFX*), belum ada *ambience* suara kota/hujan/kereta | **P3:** Tambah **suara suasana (`Suasana`)** prosedural (rintik hujan lembut & *chime* stasiun) + slider volume mandiri & konfirmasi *inline* pada tombol `Mulai Ulang`. |
| **Onboarding Ringan** | *Progressive disclosure* (UI muncul satu per satu di Hari 1) | Seluruh HUD tampil sekaligus sejak Hari 1 | **P3:** Opsional: sembunyikan sementara tombol lanjutan (`Jurnal`, `Peta`) di menit pertama Hari 1 atau beri kilau petunjuk lembut (*stepping-stone breadcrumbs*). |

### Ringkasan Arah Desain ke Depan
> **Formula Terbaik untuk Merantau Jepang:** Pertahankan **keunikan belajar 60 kosakata Jepang dari konteks nyata** + **dunia kota Sakura `26 × 18` yang hidup**, lalu balut dengan **4 resep emas dari referensi**:
> 1. **Mini-game taktil & cepat (30–60 detik)** yang *fail-gentle* dan berakhir dengan **struk kertas `レシート`**.
> 2. **Humor & kehangatan mikro** (monolog batin, *flavor text* jenaka, pesan *Grup Keluarga*, dan mimpi pagi).
> 3. **Koleksi santai berhadiah** (**`Album Kucing Sakura`** & bonus kunjungan ke-3).
> 4. **Navigasi bebas hambatan** (notepad `Hari ini` klik-jalan, kompas tepi layar, dan *occlusion transparency*).

---

[← 05 Visual, Audio & Arsitektur](./05-visual-audio-dan-arsitektur.md) · [Indeks Utama](./README.md)
