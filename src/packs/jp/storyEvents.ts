import type { StoryEvent } from '../../types/game';

/**
 * 10 Event Cerita Harian Terjadwal (Hari 2 - 13) + Encounter Taman & Klinik Dinamis.
 * Menggambarkan perjalanan emosional & realistis perantau Indonesia di Jepang.
 */
export const DAILY_STORY_EVENTS: StoryEvent[] = [
  {
    id: 'ev_day2_ac',
    dayTrigger: 2,
    pathFilter: 'all',
    location: 'morning',
    icon: '❄️',
    speaker: 'Remote AC Kamar 1K',
    title: 'Hari 2 — Misteri Tombol Remote AC',
    narrative:
      'Udara kamar mulai terasa dingin menusuk. Kamu mengambil remote AC di dinding, tetapi seluruh tombolnya hanya bertulisan Kanji tanpa satu pun huruf alfabet.',
    jpQuote: '【冷房】  /  【暖房】',
    vocabIds: ['reibou', 'danbou'],
    contextClue: 'Satu tombol memiliki ikon keping salju biru, satunya lagi ikon matahari oranye.',
    choices: [
      {
        id: 'press_danbou',
        label: 'Tekan tombol 「暖房」 (ikon matahari oranye)',
        jpHintId: 'danbou',
        outcomeTitle: 'Kamar Mulai Menghangat!',
        outcomeText:
          'Hembusan udara hangat langsung memenuhi kamar 1K-mu. Rasanya jauh lebih nyaman! Kamu mencatat kedua kata AC itu di buku sakumu.',
        learnVocabIds: ['danbou', 'reibou'],
        deltas: { mental: 10, kesehatan: 5, bahasaXp: 16 },
      },
      {
        id: 'press_reibou',
        label: 'Tekan tombol 「冷房」 (ikon salju biru)',
        jpHintId: 'reibou',
        outcomeTitle: 'Brrr! Kamar Malah Jadi Kulkas!',
        outcomeText:
          'Angin es langsung berembus kencang! Kamu buru-buru mematikannya sambil tertawa getir. Setidaknya sekarang kamu tidak akan pernah lupa beda Reibou dan Danbou.',
        learnVocabIds: ['reibou', 'danbou'],
        deltas: { mental: -4, kesehatan: -5, bahasaXp: 12 },
      },
    ],
  },
  {
    id: 'ev_day3_gomi',
    dayTrigger: 3,
    pathFilter: 'all',
    location: 'morning',
    icon: '🗑️',
    speaker: 'Kenji (Tetangga Kamar 202)',
    title: 'Hari 3 — Pelajaran Pilah Sampah Jepang',
    narrative:
      'Saat kamu hendak membawa kantong sampah plastik campuran keluar pintu, Kenji dari kamar sebelah menyapamu dengan ramah sambil menunjuk papan jadwal warna oranye.',
    jpQuote: 'すみません！今日は「燃えるゴミ」の日だよ。頑張ってね！',
    vocabIds: ['sumimasen', 'gomi', 'ganbatte'],
    contextClue: 'Kenji membantu memisahkan botol plastikmu agar tidak ditegur pengurus apartemen.',
    choices: [
      {
        id: 'thank_kenji',
        label: 'Ucapkan terima kasih sopan & pilah ulang bersama Kenji',
        jpHintId: 'arigatou',
        outcomeTitle: 'Tetangga Pertama yang Akrab!',
        outcomeText:
          'Kenji tersenyum lebar mendengar "Arigatou gozaimasu!" darimu. Ia bilang kapan-kapan kalau bertemu di Taman Sakura seberang jembatan, ia mau mentraktirmu teh hangat.',
        learnVocabIds: ['gomi', 'arigatou', 'ganbatte'],
        deltas: { mental: 12, bahasaXp: 18, bondKenji: 25 },
      },
      {
        id: 'bow_shy',
        label: 'Membungkuk canggung lalu cepat-cepat kembali masuk kamar',
        outcomeTitle: 'Sedikit Canggung, Tapi Aman',
        outcomeText:
          'Kamu merasa sedikit malu karena belum bisa membalas panjang lebar, namun kamu tetap mencatat aturan sampah agar besok tidak salah lagi.',
        learnVocabIds: ['gomi'],
        deltas: { mental: -2, bahasaXp: 10, bondKenji: 8 },
      },
    ],
  },
  {
    id: 'ev_day4_cityhall_letter',
    dayTrigger: 4,
    pathFilter: 'all',
    location: 'morning',
    icon: '🏛️',
    speaker: 'Amplop Resmi di Kotak Pos',
    title: 'Hari 4 — Surat Panggilan Balai Kota (区役所)',
    narrative:
      'Sebuah amplop cokelat resmi terselip di kotak pos apartemenmu. Isinya penuh Kanji, tetapi ada peta kecil menuju gedung Balai Kota Sakura di seberang jalan.',
    jpQuote: '「区役所」で「住民票」と「保険証」の手続きをお願いします。',
    vocabIds: ['kuyakusho', 'juminhyo', 'hokensho'],
    contextClue: 'Setiap penduduk baru di Jepang wajib lapor alamat untuk mendapat kartu asuransi kesehatan!',
    choices: [
      {
        id: 'note_cityhall',
        label: 'Catat alamatnya & berencana mampir ke Balai Kota (区役所) hari ini',
        outcomeTitle: 'Misi Baru: Lapor Diri ke Balai Kota!',
        outcomeText:
          'Bagus! Kunjungi gedung 🏛️ Balai Kota (区役所) di kota dan bicara dengan Aoi-san. Setelah mendaftar, kamu akan mendapat tunjangan adaptasi ¥2.000 dan diskon biaya klinik!',
        learnVocabIds: ['kuyakusho', 'juminhyo', 'hokensho'],
        deltas: { mental: 6, bahasaXp: 14 },
      },
      {
        id: 'postpone_letter',
        label: 'Simpan dulu di meja sambil mencari arti kata-katanya pelan-pelan',
        outcomeTitle: 'Surat Tersimpan di Meja',
        outcomeText:
          'Kamu menempelkan surat itu di papan catatan agar tidak lupa. Kamu bisa datang ke Balai Kota kapan saja saat senggang.',
        learnVocabIds: ['kuyakusho'],
        deltas: { bahasaXp: 8 },
      },
    ],
  },
  {
    id: 'ev_day5_rain_homesick',
    dayTrigger: 5,
    pathFilter: 'all',
    location: 'morning',
    icon: '🌧️',
    speaker: 'Hujan Pertama di Tokyo',
    title: 'Hari 5 — Hujan Deras & Rasa Rindu Rumah',
    narrative:
      'Sejak subuh hujan turun tanpa henti mengetuk kaca jendela kamarmu. Bau aspal basah mengingatkanmu pada sore hujan di Indonesia—rasa rindu rumah tiba-tiba terasa berat di dada.',
    jpQuote: '大丈夫ですか？',
    vocabIds: ['daijoubu'],
    contextClue: 'Ponselmu bergetar: ada pesan singkat dari Ibu dan juga notifikasi dari Kenji.',
    choices: [
      {
        id: 'call_ibu_rain',
        label: 'Video call Ibu sebentar sambil menyeduh minuman hangat',
        outcomeTitle: 'Suara Rumah yang Menenangkan',
        outcomeText:
          'Mendengar tawa Ibu di seberang sana membuat bahumu terasa lebih ringan. "Pelan-pelan saja, Nak," pesan Ibu sebelum menutup telepon.',
        learnVocabIds: ['daijoubu', 'ocha'],
        deltas: { mental: 18, energi: 5, bondIbu: 25, bahasaXp: 8 },
      },
      {
        id: 'study_rain',
        label: 'Alihkan rindu dengan fokus menghafal kosakata di dekat jendela',
        outcomeTitle: 'Rindu Jadi Bahan Bakar',
        outcomeText:
          'Ditemani suara rintik hujan, kamu membuka buku catatan dan bertekad suatu hari nanti bisa berbicara lancar tanpa ragu.',
        learnVocabIds: ['daijoubu'],
        deltas: { mental: 4, energi: -8, bahasaXp: 24 },
      },
    ],
  },
  {
    id: 'ev_day6_station_lost',
    dayTrigger: 6,
    pathFilter: 'all',
    location: 'morning',
    icon: '🚉',
    speaker: 'Pak Ekiin (Stasiun Sakura)',
    title: 'Hari 6 — Pengalaman Pertama di Stasiun Kereta',
    narrative:
      'Pagi ini kamu berjalan-jalan melihat suasana Stasiun Sakura di utara jalan. Kereta datang sangat tepat waktu, tetapi ratusan penumpang bergerak cepat ke arah papan warna-warni.',
    jpQuote: '「電車」の「乗り換え」はこちら！「出口」はあちらですよ。',
    vocabIds: ['densha', 'norikae', 'deguchi'],
    contextClue: 'Petugas stasiun berseragam rapi menunjuk papan kuning bertuliskan 出口 (Pintu Keluar).',
    choices: [
      {
        id: 'ask_ekiin',
        label: 'Tanya sopan ke Pak Ekiin sambil menunjuk peta rute stasiun',
        outcomeTitle: 'Berani Bertanya di Stasiun!',
        outcomeText:
          'Pak Ekiin dengan sabar menjelaskan cara membaca papan 出口 (Pintu Keluar) dan 乗り換え (Transit). Mampirlah ke dalam Stasiun Sakura nanti untuk membuat Kartu IC kereta!',
        learnVocabIds: ['densha', 'norikae', 'deguchi', 'kippu'],
        deltas: { mental: 10, bahasaXp: 20 },
      },
      {
        id: 'follow_crowd',
        label: 'Ikuti arus penumpang saja sambil mengamati tanda panah',
        outcomeTitle: 'Belajar dari Pengamatan',
        outcomeText:
          'Sempat nyasar satu pintu keluar, tapi kamu akhirnya hafal simbol kuning 出口 dan jadwal kereta lokal!',
        learnVocabIds: ['densha', 'deguchi'],
        deltas: { energi: -6, bahasaXp: 14 },
      },
    ],
  },
  {
    id: 'ev_day7_night_discount',
    dayTrigger: 7,
    pathFilter: 'all',
    location: 'morning',
    icon: '🏷️',
    speaker: 'Kenji (Menjelang Jatuh Tempo Sewa)',
    title: 'Hari 7 — Rahasia Stiker Kuning Malam (割引)',
    narrative:
      'Malam ini tagihan sewa minggu pertama (家賃 ¥18.000) akan jatuh tempo! Di lorong apartemen, Kenji melihatmu menghitung recehan dan langsung membisikkan trik bertahan hidup paling sakti di Jepang.',
    jpQuote: '夜のコンビニは「割引」シールがあるよ！あと「卵」と野菜で「自炊」するとすごく安い！',
    vocabIds: ['waribiki', 'tamago', 'jisui'],
    contextClue: 'Kenji menunjuk stiker diskon kuning -30% saat malam hari di Konbini serta tips memasak sendiri di kamar.',
    choices: [
      {
        id: 'learn_budget_hack',
        label: 'Catat rahasia Diskon Malam (割引) & resep masak sendiri (自炊)',
        outcomeTitle: 'Ilmu Hemat Anak Rantau Terbuka!',
        outcomeText:
          'Mulai sekarang, jika kamu ke Konbini pada waktu 🌙 Malam, bento, onigiri, sayur, & telur mendapat Stiker Diskon -30%! Kamu juga bisa memasak Nasi Telur Rantau (自炊) di Dapur Mini!',
        diaryNote: 'Kenji membocorkan rahasia stiker diskon malam Konbini (割引 -30%) dan tips masak sendiri (自炊).',
        learnVocabIds: ['waribiki', 'jisui', 'tamago'],
        deltas: { mental: 12, bahasaXp: 18, bondKenji: 15 },
      },
      {
        id: 'focus_work_day7',
        label: 'Berterima kasih & langsung bersiap memastikan saldo sewa cukup',
        outcomeTitle: 'Siap Hadapi Sewa Minggu Pertama!',
        outcomeText:
          'Kamu mengecek saldo di dompet dan bertekad menyelesaikan hari ketujuh dengan tenang. Trik diskon malam dari Kenji tetap kamu simpan di catatan.',
        diaryNote: 'Hari 7: Menyiapkan tabungan untuk sewa minggu pertama 家賃 sambil mengingat tips diskon malam.',
        learnVocabIds: ['waribiki', 'jisui'],
        deltas: { mental: 8, bahasaXp: 14, bondKenji: 10 },
      },
    ],
  },
  {
    id: 'ev_day8_shiokuri',
    dayTrigger: 8,
    pathFilter: 'all',
    location: 'morning',
    icon: '💌',
    speaker: 'Pencapaian Minggu Pertama',
    title: 'Hari 8 — Sewa Pertama Lunas & Kirim Kabar ke Ibu',
    narrative:
      'Kamu berhasil melewati minggu pertama yang paling berat! Sewa kamar minggu pertama sudah beres, dan kamu mulai hafal ritme jalanan dari apartemen hingga jembatan sungai.',
    jpQuote: '家族への「仕送り」',
    vocabIds: ['shiokuri'],
    contextClue: 'Kamu mempertimbangkan apakah ingin menyisihkan sebagian Yen untuk dikirim ke Ibu di Indonesia.',
    choices: [
      {
        id: 'send_remittance',
        label: 'Kirim ¥3.000 ke Ibu sebagai kiriman pertama (仕送り)',
        requiresYen: 3000,
        outcomeTitle: 'Kiriman Pertama yang Mengharukan!',
        outcomeText:
          'Ibu membalas dengan suara bergetar bahagia: bukan soal besarnya nominal, melainkan bangga melihatmu sudah bisa berdiri di kaki sendiri di negeri orang.',
        diaryNote: 'Sewa minggu pertama lunas! Berhasil mengirim 仕送り pertama ¥3.000 untuk Ibu di Indonesia.',
        learnVocabIds: ['shiokuri'],
        deltas: { yen: -3000, remitYen: 3000, mental: 22, bondIbu: 35, bahasaXp: 15 },
      },
      {
        id: 'save_first',
        label: 'Simpan dulu untuk dana darurat, kirim foto kamar saja ke Ibu',
        outcomeTitle: 'Langkah Finansial yang Bijak',
        outcomeText:
          'Ibu sangat mengerti dan justru berpesan agar kamu mengutamakan makan dan sewa kamar dulu di bulan pertama.',
        diaryNote: 'Sewa minggu pertama lunas. Mengirim foto kamar 1K ke Ibu sambil menjaga dana darurat.',
        learnVocabIds: ['shiokuri'],
        deltas: { mental: 10, bondIbu: 15, bahasaXp: 10 },
      },
    ],
  },
  {
    id: 'ev_day9_laundry_hana',
    dayTrigger: 9,
    pathFilter: 'all',
    location: 'morning',
    icon: '🧺',
    speaker: 'Obaachan Hana (Coin Laundry)',
    title: 'Hari 9 — Baju Basah & Obrolan Hangat di Coin Laundry',
    narrative:
      'Hujan kembali turun dan cucian di balkon kamar 1K-mu tidak kunjung kering. Kamu mampir ke Coin Laundry di pinggir jalan dan bertemu Obaachan Hana yang sedang melipat handuk hangat.',
    jpQuote: '雨の日は「洗濯」と「乾燥」が大変ね！はい、飴どうぞ。',
    vocabIds: ['sentaku', 'kansou'],
    contextClue: 'Obaachan Hana memberimu permen jeruk yuzu sambil menunjuk mesin pengering yang berputar hangat.',
    choices: [
      {
        id: 'chat_hana',
        label: 'Terima permen sambil bercerita pelan bahwa kamu dari Indonesia',
        outcomeTitle: 'Momen Pertama Ngobrol Lancar dengan Warga Lokal!',
        outcomeText:
          'Tiba-tiba kamu sadar: kamu memahami hampir semua perkataan Obaachan Hana! Ia tersenyum bangga: "Bahasa Jepangmu sudah jauh lebih baik, Nak!"',
        diaryNote: 'Hari hujan di Coin Laundry — untuk pertama kalinya bisa mengobrol hangat bersama Obaachan Hana!',
        learnVocabIds: ['sentaku', 'kansou', 'arigatou'],
        deltas: { mental: 18, kesehatan: 6, bahasaXp: 20, bondKenji: 10, bondHana: 28 },
      },
      {
        id: 'nod_warmly',
        label: 'Senyum hangat, ucapkan Arigatou, lalu fokus menunggu pengering',
        outcomeTitle: 'Cucian Kering & Hati Hangat',
        outcomeText:
          'Baju-bajumu kembali wangi dan kering sempurna. Suasana hangat di Coin Laundry membuat hari hujan terasa jauh lebih nyaman.',
        diaryNote: 'Mengeringkan cucian di Coin Laundry bersama Obaachan Hana di tengah hujan Tokyo.',
        learnVocabIds: ['sentaku', 'kansou'],
        deltas: { mental: 12, kesehatan: 8, bahasaXp: 14, bondHana: 16 },
      },
    ],
  },
  {
    id: 'ev_day10_pekerja_check',
    dayTrigger: 10,
    pathFilter: 'pekerja',
    location: 'morning',
    icon: '🔍',
    speaker: 'Senpai Sato (Gudang Logistik)',
    title: 'Hari 10 — Salah Rak & Etika Pengecekan Tim (確認)',
    narrative:
      'Di gudang pagi ini, seorang staf pemagang baru (新人) hampir menaruh kardus bertuliskan 冷蔵 (Pendingin) ke rak biasa. Kalau tidak segera dicegah, barang pelanggan bisa rusak sebelum truk berangkat!',
    jpQuote: '「新人」さん、もう一度「確認」しましょう！間違えたら「申し訳ありません」とすぐ報告ね。',
    vocabIds: ['shinjin', 'kakunin', 'moushiwake'],
    contextClue: 'Di budaya kerja Jepang, berani melakukan 確認 (pengecekan ulang) lebih dihargai daripada diam saja.',
    choices: [
      {
        id: 'speak_up_check',
        label: 'Berani menyapa sopan ("Sumimasen, kakunin!") & bantu memindahkan paket',
        outcomeTitle: 'Dipuji Senpai Sato di Depan Tim!',
        outcomeText:
          'Senpai Sato melihat kesigapanmu dan mengacungkan jempol: "Kerja tim yang hebat! Kamu bukan pemagang biasa lagi." Rekan barumu pun sangat berterima kasih.',
        diaryNote: 'Berani mengingatkan rekan kerja dengan kata 確認 (cek ulang) hingga dipuji Senpai Sato.',
        learnVocabIds: ['shinjin', 'kakunin', 'moushiwake'],
        deltas: { mental: 14, bahasaXp: 22, bondMentor: 24, yen: 1000 },
      },
      {
        id: 'quiet_fix',
        label: 'Pindahkan kardus diam-diam tanpa banyak bicara agar tidak canggung',
        outcomeTitle: 'Paket Selamat, Pelajaran Komunikasi',
        outcomeText:
          'Barang berhasil diselamatkan sebelum truk datang. Senpai mengingatkan bahwa melatih ucapan 確認 bersama tim akan membuat kerja jauh lebih kompak.',
        diaryNote: 'Menyelamatkan paket pendingin di gudang dan belajar pentingnya komunikasi 確認.',
        learnVocabIds: ['kakunin', 'shinjin'],
        deltas: { mental: 6, bahasaXp: 14, bondMentor: 10 },
      },
    ],
  },
  {
    id: 'ev_day10_freelance_revision',
    dayTrigger: 10,
    pathFilter: 'freelance',
    location: 'morning',
    icon: '📝',
    speaker: 'Pesan Klien Lokal',
    title: 'Hari 10 — Revisi Mendadak & Negosiasi Sopan (見積もり)',
    narrative:
      'Pagi-pagi masuk pesan dari klien lokal yang meminta tambahan 2 banner ekstra di luar kesepakatan awal. Kamu harus belajar profesional: kapan menagih estimasi tambahan (見積もり) secara sopan!',
    jpQuote: '追加の「修正お願いします」！新しい「見積もり」を「丁寧」に送ってもらえますか？',
    vocabIds: ['shuusei', 'mitsumori', 'teinei'],
    contextClue: 'Klien Jepang justru menghormati freelancer yang jelas & sopan (丁寧) soal estimasi biaya tambahan.',
    choices: [
      {
        id: 'send_polite_quote',
        label: 'Kirim estimasi tambahan (見積もり) dengan bahasa sopan (+¥2.200)',
        outcomeTitle: 'Negosiasi Profesional Berhasil!',
        outcomeText:
          'Klien membalas cepat: "Sangat rapi dan profesional (丁寧)!" Mereka langsung menyetujui tambahan bayaran ¥2.200. Kamu makin percaya diri sebagai freelancer di Jepang!',
        diaryNote: 'Berhasil menegosiasikan estimasi tambahan (見積もり) secara profesional kepada klien Jepang.',
        learnVocabIds: ['mitsumori', 'teinei', 'shuusei'],
        deltas: { yen: 2200, energi: -10, mental: 16, bahasaXp: 22, bondMentor: 22 },
      },
      {
        id: 'free_small_fix',
        label: 'Kerjakan revisi kecil gratis demi menjaga hubungan baik (-12 Energi)',
        outcomeTitle: 'Klien Senang, Energi Terkuras',
        outcomeText:
          'Klien berterima kasih atas kebaikanmu, namun Ibu Tanaka berpesan agar lain kali jangan ragu mengirim 見積もり agar kerja kerasmu tetap dihargai adil.',
        diaryNote: 'Membantu revisi klien dan mendapat nasihat bisnis berharga dari Ibu Tanaka soal 見積もり.',
        learnVocabIds: ['mitsumori', 'shuusei'],
        deltas: { energi: -12, mental: 6, bahasaXp: 16, bondMentor: 14 },
      },
    ],
  },
  {
    id: 'ev_day11_pekerja_trust',
    dayTrigger: 11,
    pathFilter: 'pekerja',
    location: 'morning',
    icon: '📦',
    speaker: 'Senpai Sato (Kepala Gudang)',
    title: 'Hari 11 — Kepercayaan Baru dari Senpai',
    narrative:
      'Pagi ini Senpai Sato mengirim pesan singkat. Karena kamu makin jarang salah membaca label paket di gudang, ia menawarkanmu tanggung jawab shift khusus dengan bonus tambahan.',
    jpQuote: 'いつも「お疲れ様です」！明日、大事な「至急」荷物をお願いできる？',
    vocabIds: ['otsukaresama', 'shikyuu'],
    contextClue: 'Senpai tampak mulai menghargai ketekunanmu meski bahasamu belum sempurna.',
    choices: [
      {
        id: 'accept_bonus_shift',
        label: 'Terima tantangan dengan percaya diri (+¥3.500, -15 Energi)',
        outcomeTitle: 'Reputasi Pekerja Meningkat!',
        outcomeText:
          'Senpai menepuk pundakmu saat selesai: "Kamu cepat belajar!" Kepercayaan dirimu di Jepang melonjak drastis.',
        diaryNote: 'Dipercaya Senpai Sato menangani pengiriman kilat 至急 dan menerima bonus ¥3.500!',
        learnVocabIds: ['otsukaresama', 'shikyuu'],
        deltas: { yen: 3500, energi: -15, mental: 14, bahasaXp: 20, bondMentor: 30 },
      },
      {
        id: 'keep_steady',
        label: 'Jaga ritme kerja normal agar kesehatan tetap prima',
        outcomeTitle: 'Tetap Konsisten & Sehat',
        outcomeText:
          'Senpai menghargai kejujuranmu menjaga kondisi fisik. Ia tetap memberimu minuman hangat gratis di ruang istirahat.',
        diaryNote: 'Menjaga keseimbangan fisik saat shift gudang; Senpai menghargai konsistensiku.',
        learnVocabIds: ['otsukaresama'],
        deltas: { kesehatan: 10, mental: 8, bahasaXp: 12, bondMentor: 15 },
      },
    ],
  },
  {
    id: 'ev_day11_freelance_breakthrough',
    dayTrigger: 11,
    pathFilter: 'freelance',
    location: 'morning',
    icon: '✨',
    speaker: 'Ibu Tanaka (Kafe Kissa)',
    title: 'Hari 11 — Rekomendasi Klien dari Mulut ke Mulut',
    narrative:
      'Poster yang kamu buat untuk Kafe Kissa dipuji banyak pelanggan! Ibu Tanaka memperkenalkanmu ke pemilik Toko Buku Aoyama di seberang jalan yang mencari desainer lepas.',
    jpQuote: 'あなたの「シンプル」な作品、みんな大好きですよ！',
    vocabIds: ['shinpuru', 'arigatou'],
    contextClue: 'Ini kesempatan emas membangun jaringan klien lokal di Jepang.',
    choices: [
      {
        id: 'take_express_gig',
        label: 'Ambil proyek mini kilat untuk Toko Buku Aoyama (+¥4.000, -15 Energi)',
        outcomeTitle: 'Portofolio Jepang Pertamamu Bersinar!',
        outcomeText:
          'Karya minimalismu langsung dipajang di etalase toko buku. Kamu mulai yakin jalur freelance di Jepang benar-benar bisa diandalkan!',
        diaryNote: 'Poster Kafe Kissa dipuji! Dapat proyek rekomendasi pertama dari Toko Buku Aoyama (+¥4.000).',
        learnVocabIds: ['shinpuru', 'arigatou', 'osusume'],
        deltas: { yen: 4000, energi: -15, mental: 16, bahasaXp: 22, bondMentor: 30 },
      },
      {
        id: 'coffee_chat_only',
        label: 'Datang berkenalan santai dulu & tukar kontak (+Mental & Bahasa)',
        outcomeTitle: 'Jaringan Baru Tanpa Stres',
        outcomeText:
          'Obrolan hangat di kafe melatih pendengaran bahasa Jepangmu secara alami tanpa tekanan tenggat waktu.',
        diaryNote: 'Berkenalan dengan pemilik Toko Buku Aoyama lewat rekomendasi Ibu Tanaka.',
        learnVocabIds: ['arigatou', 'osusume'],
        deltas: { mental: 14, bahasaXp: 18, bondMentor: 20 },
      },
    ],
  },
  {
    id: 'ev_day12_lantern_matsuri',
    dayTrigger: 12,
    pathFilter: 'all',
    location: 'morning',
    icon: '🏮',
    speaker: 'Obaachan Hana & Kenji',
    title: 'Hari 12 — Festival Lentera Lingkungan Sakura (祭り)',
    narrative:
      'Suasana Lingkungan Sakura hari ini tampak meriah! Obaachan Hana dan Kenji sedang menggantung lentera kertas merah-putih di dekat Gerbang Torii Taman Sakura dan mengajakmu ikut membantu.',
    jpQuote: '今日は地域の小さな「祭り」よ！大切な「友達」も一緒に手伝ってくれる？',
    vocabIds: ['matsuri', 'tomodachi'],
    contextClue: 'Obaachan Hana dan Kenji memanggilmu 友達 (sahabat) di hadapan warga lingkungan Sakura!',
    choices: [
      {
        id: 'help_lanterns',
        label: 'Ikut memasang lentera festival bersama warga (-10 Energi, +Relasi Besar)',
        outcomeTitle: 'Diterima Hangat sebagai Bagian Lingkungan Sakura!',
        outcomeText:
          'Saat senja tiba, puluhan lentera menyala keemasan di atas jembatan merah. Obaachan Hana menghadiahkanmu takoyaki hangat dan ucapan "Terima kasih, sahabatku (友達)!"',
        diaryNote: 'Ikut memasang lentera di Festival Lingkungan Sakura (祭り) — dipanggil 友達 oleh warga!',
        learnVocabIds: ['matsuri', 'tomodachi'],
        deltas: { energi: -10, lapar: 24, mental: 24, bahasaXp: 20, bondKenji: 18, bondHana: 30 },
      },
      {
        id: 'visit_festival_briefly',
        label: 'Mampir sebentar menyapa & memotret lentera untuk dikirim ke Ibu',
        outcomeTitle: 'Foto Lentera untuk Keluarga di Indonesia',
        outcomeText:
          'Kamu mengabadikan cahaya lentera Sakura dan mengirimkannya ke Ibu. Kenji tertawa senang melihatmu menikmati budaya lokal Jepang.',
        diaryNote: 'Menikmati keindahan Festival Lentera Sakura (祭り) dan mengirim fotonya kepada Ibu.',
        learnVocabIds: ['matsuri', 'tomodachi'],
        deltas: { mental: 16, bahasaXp: 14, bondKenji: 10, bondHana: 15, bondIbu: 12 },
      },
    ],
  },
  {
    id: 'ev_day13_celebration',
    dayTrigger: 13,
    pathFilter: 'all',
    location: 'morning',
    icon: '🥂',
    speaker: 'Kenji & Rekan Lingkungan Sakura',
    title: 'Hari 13 — Undangan Makan Malam Perayaan Kecil',
    narrative:
      'Tak terasa dua minggu pertamamu di Jepang hampir berakhir! Kenji dan mentormu mengajakmu berkumpul santai di Kafe Kissa untuk merayakan keberhasilanmu bertahan sejauh ini.',
    jpQuote: 'よく頑張ったね！「乾杯！」ここがもう一つの家だよ。',
    vocabIds: ['kampai', 'tadaima'],
    contextClue: 'Mereka mengangkat gelas teh oolong hangat sambil tersenyum lebar menyambutmu sebagai bagian dari lingkungan Sakura.',
    choices: [
      {
        id: 'join_dinner',
        label: 'Ikut bersulang 「乾杯！」 dan ceritakan kisah kocak hari pertamamu (¥800)',
        requiresYen: 800,
        outcomeTitle: 'Malam yang Tak Terlupakan!',
        outcomeText:
          'Semua tertawa hangat saat kamu bercerita pernah salah pencet remote AC dan gugup di kasir konbini. Saat melangkah pulang ke kamar, kata "ただいま (Aku pulang)" terasa begitu tulus.',
        diaryNote: 'Bersulang 乾杯 bersama Kenji dan mentor. Saat pulang ke kamar, "ただいま" terasa begitu tulus.',
        learnVocabIds: ['kampai', 'tadaima'],
        deltas: { yen: -800, mental: 25, lapar: 30, bahasaXp: 22, bondKenji: 20, bondMentor: 20, bondHana: 12 },
      },
      {
        id: 'tea_toast_free',
        label: 'Ikut sebentar minum teh gratis lalu pulang hemat untuk sewa besok',
        outcomeTitle: 'Hangat & Tetap Hemat',
        outcomeText:
          'Kenji mengerti kamu sedang menabung untuk sewa minggu kedua dan justru membungkuskan kue manis untukmu bawa pulang!',
        diaryNote: 'Ikut bersulang singkat bersama Kenji sambil tetap menjaga tabungan sewa minggu kedua.',
        learnVocabIds: ['kampai', 'tadaima'],
        deltas: { mental: 16, lapar: 15, bahasaXp: 15, bondKenji: 12, bondMentor: 10 },
      },
    ],
  },
  {
    id: 'ev_day14_ibu_letter',
    dayTrigger: 14,
    pathFilter: 'all',
    location: 'morning',
    icon: '📔',
    speaker: 'Pesan Panjang Ibu & Buku Harian (日記)',
    title: 'Hari 14 — Surat Balasan Ibu & Halaman Masa Depan (未来)',
    narrative:
      'Hari terakhir minggu kedua telah tiba! Di meja kamar, kamu membuka Buku Harian (日記) sambil membaca pesan panjang dari Ibu yang selalu memantau kabarmu dari Indonesia. Malam ini sewa minggu kedua jatuh tempo, dan besok pagi adalah evaluasi akhir Bab 1.',
    jpQuote: 'これまでの「日記」を読み返して、明るい「未来」へ進もう！',
    vocabIds: ['nikki', 'mirai'],
    contextClue: 'Saatnya menuliskan harapan terbesar Raka sebelum melangkah ke hari penentuan besok.',
    choices: [
      {
        id: 'write_hope_home',
        label: 'Tulis tekad: "Menjadikan Sakura rumah kedua & terus membanggakan Ibu"',
        outcomeTitle: 'Halaman Terakhir Bab 1 Tertulis Indah',
        outcomeText:
          'Kamu menutup buku harian dengan senyum tenang. Dari yang tadinya bingung membaca satu huruf Kanji pun, kini kamu punya sahabat, pekerjaan, dan cerita sendiri di Tokyo.',
        diaryNote: 'Hari 14: Menulis halaman penutup Bab 1 — siap melangkah menuju masa depan (未来) di Jepang.',
        learnVocabIds: ['nikki', 'mirai'],
        deltas: { mental: 18, energi: 10, bahasaXp: 18, bondIbu: 20 },
      },
      {
        id: 'write_hope_career',
        label: 'Tulis tekad: "Mengasah keahlian & bahasa agar makin mandiri secara finansial"',
        outcomeTitle: 'Semangat Profesional Menyala!',
        outcomeText:
          'Kamu mengecek kembali tabungan (貯金) dan target kariermu. Apa pun hasil evaluasi besok, fondasi dua minggu pertama ini adalah modal paling berharga.',
        diaryNote: 'Hari 14: Memantapkan target karier & tabungan (貯金) untuk masa depan (未来).',
        learnVocabIds: ['nikki', 'mirai', 'chokin'],
        deltas: { mental: 14, bahasaXp: 22, bondMentor: 12 },
      },
    ],
  },
];

export const PARK_ENCOUNTERS: StoryEvent[] = [
  {
    id: 'park_kenji_tea',
    location: 'park',
    icon: '🌳',
    speaker: 'Kenji (Di Bangku Taman Sakura)',
    title: 'Sore Santai di Taman Lingkungan',
    narrative:
      'Kamu melihat Kenji sedang duduk santai di bawah pohon sakura sambil memegang dua botol teh hijau hangat dari mesin penjual otomatis.',
    jpQuote: '「温かいお茶」、飲む？今日もお疲れ様！',
    vocabIds: ['ocha', 'otsukaresama'],
    contextClue: 'Kenji menyodorkan satu botol teh hijau hangat untukmu.',
    choices: [
      {
        id: 'accept_tea',
        label: 'Terima teh hangat & mengobrol pelan (Latihan bahasa + Mental)',
        outcomeTitle: 'Persahabatan yang Hangat',
        outcomeText:
          'Kalian mengobrol campur bahasa Jepang sederhana, gestur tangan, dan tawa. Rasa kesepian di perantauan jauh berkurang!',
        learnVocabIds: ['ocha', 'otsukaresama', 'arigatou'],
        deltas: { mental: 16, kesehatan: 5, bahasaXp: 15, bondKenji: 20 },
      },
      {
        id: 'walk_quiet',
        label: 'Sapa singkat lalu jalan santai menikmati angin taman',
        outcomeTitle: 'Pikiran Kembali Segar',
        outcomeText:
          'Jalan kaki tanpa terburu-buru membuat energi mentalmu pulih. Kamu juga menghafal papan nama jalan di sekitar taman.',
        learnVocabIds: ['ocha'],
        deltas: { mental: 12, energi: 5, bahasaXp: 10, bondKenji: 8 },
      },
    ],
  },
  {
    id: 'park_elder_cat',
    location: 'park',
    icon: '🐈',
    speaker: 'Obaachan Hana di Dekat Gerbang Torii',
    title: 'Kucing Jalanan & Nenek Ramah',
    narrative:
      'Seekor kucing oranye duduk manis di tangga kuil kecil. Obaachan Hana tersenyum melihatmu ikut mengelus kucing itu.',
    jpQuote: '日本での生活、「大丈夫ですか？」頑張ってね！',
    vocabIds: ['daijoubu', 'ganbatte'],
    contextClue: 'Nenek itu menanyakan kabarmu tinggal di Jepang dengan nada sangat keibuan.',
    choices: [
      {
        id: 'reply_genki',
        label: 'Senyum lebar & jawab "Hai, daijoubu desu! Arigatou!"',
        outcomeTitle: 'Diberi Permen Yuzu & Doa Hangat',
        outcomeText:
          'Nenek itu tertawa senang dan memberimu permen jeruk yuzu. Momen sederhana ini membuat Jepang terasa sedikit lebih seperti rumah.',
        learnVocabIds: ['daijoubu', 'ganbatte', 'arigatou'],
        deltas: { mental: 18, bahasaXp: 16, bondKenji: 6, bondHana: 20 },
      },
    ],
  },
  {
    id: 'park_aoi_saving',
    location: 'park',
    icon: '👩🏻‍💼',
    speaker: 'Aoi-san (Istirahat Siang di Taman)',
    title: 'Obrolan Hemat & Tips Tabungan (貯金)',
    narrative:
      'Di bangku dekat sungai kecil, Aoi-san dari Balai Kota sedang makan onigiri sambil menyapamu ramah. Ia berbagi tips menyisihkan tabungan (貯金) dan memanfaatkan diskon malam di Jepang.',
    jpQuote: '「自炊」と夜の「割引」を上手に使うと、「貯金」が増えますよ！',
    vocabIds: ['jisui', 'waribiki', 'chokin'],
    contextClue: 'Aoi-san menjelaskan kombinasi masak sendiri (自炊) + diskon malam (割引) untuk mempercepat tabungan (貯金).',
    choices: [
      {
        id: 'chat_aoi_tips',
        label: 'Catat tips finansial Aoi-san (+XP Bahasa, +Mental & +¥400 Kupon Lokal)',
        outcomeTitle: 'Dapat Tips & Kupon Belanja Lokal!',
        outcomeText:
          'Aoi-san memberimu kupon belanja komunitas Sakura senilai ¥400. "Semoga betah tinggal di distrik kami ya!" ucapnya tersenyum.',
        learnVocabIds: ['chokin', 'jisui', 'waribiki'],
        deltas: { yen: 400, mental: 14, bahasaXp: 18 },
      },
    ],
  },
];

export function getClinicEvent(hasInsurance: boolean): StoryEvent {
  const cost = hasInsurance ? 500 : 1200;
  return {
    id: 'clinic_visit',
    location: 'clinic',
    icon: '🏥',
    speaker: 'Dokter & Apoteker Klinik Sakura',
    title: hasInsurance
      ? `Berobat ke Klinik (Diskon Asuransi 保険証: ¥${cost})`
      : `Berobat ke Klinik Lokal (Tanpa Asuransi: ¥${cost.toLocaleString('id-ID')})`,
    narrative: hasInsurance
      ? 'Kamu menunjukkan Kartu Asuransi Kesehatan (保険証) dari Balai Kota sehingga biaya berobat terpotong lebih dari setengahnya! Apoteker menyerahkan kantong obat putih.'
      : 'Tubuhmu terasa kurang fit. Karena belum mengurus Kartu Asuransi (保険証) di Balai Kota, biayanya masih tarif penuh. Di apotek, petugas menunjuk tulisan aturan minum obat.',
    jpQuote: 'これは「食後に飲む薬」です。お大事に！',
    vocabIds: ['kusuri'],
    contextClue: 'Terdapat gambar mangkuk nasi diikuti panah menuju pil obat.',
    choices: [
      {
        id: 'take_medicine',
        label: `Bayar ¥${cost.toLocaleString('id-ID')}, minum obat sesudah makan & istirahat (+45 Kesehatan)`,
        requiresYen: cost,
        outcomeTitle: 'Tubuh Kembali Bugar!',
        outcomeText:
          'Untung kamu memahami aturan minum obatnya! Badanmu terasa jauh lebih ringan dan demam mereda.',
        learnVocabIds: ['kusuri'],
        deltas: { yen: -cost, kesehatan: 45, mental: 8, bahasaXp: 15 },
      },
    ],
  };
}
