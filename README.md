# Merantau: Hari Pertama di Jepang (Prototipe v0.2)

Game simulasi kehidupan **2.5D Isometrik** berbasis web tentang perjuangan seorang laki-laki Indonesia yang merantau ke Jepang dengan kemampuan bahasa Jepang mulai dari nol.

## Fitur Utama (v0.2)
- **Kamar 1K Isometrik 2.5D** — Kontrol ganda (ketuk/klik lantai atau `WASD + E`), pencahayaan waktu dinamis (`Pagi / Siang / Sore / Malam`), cuaca hujan animasi di jendela, serta dekorasi kamar yang langsung tampil saat dibeli.
- **Mekanik Hambatan Bahasa Jepang** — 30 kosakata Jepang nyata (*Konbini*, kamar, kerja, harian, klinik). Awalnya tampil bahasa Jepang asli dan perlahan membuka arti seiring level pemahaman & Buku Catatan Kosakata.
- **Dua Jalur Karier & Minigame Interaktif**:
  - **Pekerja (Shift Gudang):** Sortir 4 paket bertulisan Kanji (`割れ物注意`, `冷蔵`, `至急`, `天地無用`) bersama **Senpai Sato**.
  - **Freelance (Kreatif):** Susun 3 spesifikasi desain dari brief bahasa Jepang milik klien lokal (**Ibu Tanaka** / **Pak Kenji**).
  - **Kasir *Konbini*:** Belanja 5 produk & jawab 4 pertanyaan kasir dengan timer antrean 15 detik.
- **Cerita Harian & 3 NPC Berelasi** — Event terjadwal (Remote AC, Pilah Sampah, Hujan & *Homesick*, Kiriman Uang `仕送り` ke Ibu, Terobosan Karier), lokasi **Taman & Kuil Lokal**, serta **Klinik & Apotek**.
- **Auto-Save Lokal & Kode Save** — Progres tersimpan otomatis di `localStorage` dan dapat diekspor/impor lewat kode save.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Build produksi (digunakan juga oleh GitHub Pages):

```bash
npm run build
```

## Deploy ke GitHub Pages
Proyek ini menggunakan GitHub Actions ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)) yang otomatis membangun `dist/` dan men-deploy ke GitHub Pages setiap kali ada `push` ke branch `main`.
