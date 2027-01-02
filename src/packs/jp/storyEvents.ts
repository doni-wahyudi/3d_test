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
        label: 'Ikut memasang lentera festival bersama Kenji & Obaachan Hana (-10 Energi, +Relasi Besar)',
        setFlags: ['festival_kenji_hana'],
        outcomeTitle: 'Diterima Hangat sebagai Bagian Lingkungan Sakura!',
        outcomeText:
          'Saat senja tiba, puluhan lentera menyala keemasan di atas jembatan merah. Obaachan Hana menghadiahkanmu takoyaki hangat dan ucapan "Terima kasih, sahabatku (友達)!"',
        diaryNote: 'Ikut memasang lentera di Festival Lingkungan Sakura (祭り) — dipanggil 友達 oleh warga!',
        learnVocabIds: ['matsuri', 'tomodachi', 'omoide'],
        deltas: { energi: -10, lapar: 24, mental: 24, bahasaXp: 20, bondKenji: 18, bondHana: 30 },
      },
      {
        id: 'festival_with_rina',
        label: 'Ajak Rina jalan di bawah lentera & sketsa suasana malam Festival (思い出)',
        requiresScript: 'hiragana',
        jpResponseText: '「りなさん、いっしょにお祭りを見よう！」 (Rina, ayo lihat festival bareng!)',
        setFlags: ['festival_rina'],
        outcomeTitle: 'Malam Lentera Penuh Warna bersama Rina!',
        outcomeText:
          'Rina tersenyum lebar mendengar ajakanmu dalam Bahasa Jepang! Kalian duduk di Jembatan Merah sambil memakan yakisoba hangat sementara Rina menggambar lentera Sakura di buku sketsanya.',
        diaryNote: 'Menghabiskan malam Festival Lentera (祭り) bersama Rina di Jembatan Merah — kenangan (思い出) tak terlupakan!',
        learnVocabIds: ['matsuri', 'omoide', 'oshare'],
        deltas: { energi: -8, lapar: 20, mental: 26, bahasaXp: 24, bondRina: 28, bondKenji: 8 },
      },
      {
        id: 'festival_with_dimas',
        label: 'Ajak Mas Dimas kulineran takoyaki & foto festival buat keluarga di Indonesia',
        setFlags: ['festival_dimas'],
        outcomeTitle: 'Semangat Perantau di Tengah Lentera Sakura!',
        outcomeText:
          'Kamu dan Mas Dimas tertawa sambil memotret cahaya lentera untuk dikirim ke keluarga di Indonesia. "Keren banget kamu, Ka—baru dua minggu sudah diterima warga sini!" puji Mas Dimas.',
        diaryNote: 'Menikmati Festival Lentera (祭り) bersama Mas Dimas dan mengirim foto hangat ke keluarga di Indonesia.',
        learnVocabIds: ['matsuri', 'shashin', 'kazoku'],
        deltas: { mental: 22, lapar: 18, bahasaXp: 16, bondDimas: 24, bondIbu: 14 },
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
  {
    id: 'park_dimas_rendang',
    location: 'park',
    icon: '🇮🇩',
    speaker: 'Mas Dimas (Senior Perantau Indonesia)',
    title: 'Sore Rindu Rendang & Tips Merantau',
    narrative:
      'Di tepi sungai dekat Taman Sakura, Mas Dimas melambaikan tangan sambil memegang dua kaleng kopi hangat. "Gimana minggu ini, Ka? Kangen rendang sama sambel belum?" candanya dengan logat Bandung yang langsung mencairkan lelah.',
    jpQuote: '「夢」を追うのはマラソンだよ！「ビザ更新」も「敬語」も一歩ずつね。',
    vocabIds: ['yume', 'biza', 'keigo'],
    contextClue: 'Mas Dimas mengingatkan bahwa merantau mengejar impian (夢) itu maraton—bukan lomba lari cepat!',
    choices: [
      {
        id: 'curhat_dimas',
        label: 'Curhat jujur soal adaptasi & minta tips bertahan 3 tahun di Tokyo',
        outcomeTitle: 'Semangat Baru dari Sesama Perantau!',
        outcomeText:
          'Mas Dimas tertawa hangat: "Tahun pertamaku dulu juga nangis di depan mesin cuci koin! Yang penting jaga kesehatan, catat kosakata sedikit-sedikit, dan jangan sungkan minta tolong."',
        diaryNote: 'Ngobrol sore dengan Mas Dimas di tepi sungai — diingatkan bahwa merantau itu maraton, bukan sprint.',
        learnVocabIds: ['yume', 'biza', 'keigo'],
        deltas: { mental: 20, energi: 8, bahasaXp: 16, bondDimas: 26 },
      },
      {
        id: 'photo_sakura_dimas',
        label: 'Foto bareng di depan Gerbang Torii buat dikirim ke kampung halaman',
        outcomeTitle: 'Potret Persaudaraan di Tokyo (写真)',
        outcomeText:
          'Kalian berfoto berlatar kelopak sakura dan mengirimnya ke keluarga di Indonesia. Rasanya jauh lebih tenang tahu ada senior senegara di distrik ini!',
        diaryNote: 'Berfoto bersama Mas Dimas di Taman Sakura dan berbagi cerita tentang kampung halaman.',
        learnVocabIds: ['shashin', 'yume'],
        deltas: { mental: 16, bahasaXp: 12, bondDimas: 20, bondIbu: 10 },
      },
    ],
  },
  {
    id: 'park_rina_sketch',
    location: 'park',
    icon: '🎨',
    speaker: 'Rina (Mahasiswi Desain Sakura)',
    title: 'Sketsa Jembatan Merah & Bahasa Santai',
    narrative:
      'Rina sedang duduk di bangku taman sambil melukis Jembatan Merah Sakura dengan cat air. Melihatmu lewat, ia memanggil ceria: "Eh Raka! Aku lagi bingung kasih judul buat lukisan pameran kampusku nih!"',
    jpQuote: 'ねえラカ、友達だから「タメ口」でいいよ！この「写真」とスケッチ、どう思う？',
    vocabIds: ['tameguchi', 'shashin', 'yume'],
    contextClue: 'Rina bilang karena kalian sudah berteman, boleh bicara santai (タメ口) tanpa terlalu kaku!',
    choices: [
      {
        id: 'suggest_title_rina',
        label: 'Usulkan judul "桜橋の夢" (Impian di Jembatan Sakura) & bantu memotret sudutnya',
        outcomeTitle: 'Rina Terinspirasi Judul Karya Pertamamu!',
        outcomeText:
          '"Wah, bagus banget! 桜橋の夢 — pas banget buat pameran minggu depan!" Rina memberimu sketsa kartu pos kecil Jembatan Merah sebagai kenang-kenangan.',
        diaryNote: 'Membantu Rina memberi judul lukisan pamerannya "桜橋の夢" dan belajar bahasa santai (タメ口)!',
        learnVocabIds: ['tameguchi', 'shashin', 'yume'],
        deltas: { mental: 18, bahasaXp: 18, bondRina: 28 },
      },
      {
        id: 'practice_tameguchi',
        label: 'Latihan ngobrol santai pakai bahasa kasual Jepang sambil minum teh',
        outcomeTitle: 'Bahasa Jepang Terasa Lebih Hidup!',
        outcomeText:
          'Rina dengan sabar membetulkan intonasimu sambil tertawa kecil. Untuk pertama kalinya, berbicara bahasa Jepang tidak terasa seperti ujian sekolah—melainkan obrolan hangat antar teman!',
        diaryNote: 'Berlatih bahasa santai (タメ口) bersama Rina di bangku Taman Sakura.',
        learnVocabIds: ['tameguchi', 'oishii'],
        deltas: { mental: 14, bahasaXp: 22, bondRina: 22 },
      },
    ],
  },
];

// === 3 SIDE-STORY LOKASI INTERAKTIF (DIPICU DI DALAM GEDUNG KOTA!) ===
export const SIDE_STORY_EVENTS: Record<
  | 'office_dimas'
  | 'boutique_rina'
  | 'supermarket_obaa'
  | 'sento_rain'
  | 'postoffice_letter'
  | 'bookstore_manga'
  | 'station_tourist',
  StoryEvent
> = {
  office_dimas: {
    id: 'side_office_dimas',
    location: 'side',
    icon: '🇮🇩',
    speaker: 'Mas Dimas (Senior Perantau di Menara Sakura)',
    title: 'Side Story — Bertemu Sesama Perantau Indonesia!',
    narrative:
      'Di lobi Menara Perkantoran Sakura, seorang pria berkemeja rapi menoleh saat mendengar nada dering ponselmu. "Eh—orang Indonesia ya?! Baru datang ke Tokyo?" Senyum lebarnya langsung bikin hatimu hangat. Namanya Mas Dimas, sudah 3 tahun bekerja di lantai 4 gedung ini!',
    jpQuote: '会社では「敬語」が大事だけど、困ったら俺に聞いてね！応援してるよ！',
    vocabIds: ['keigo', 'biza', 'otsukaresama'],
    contextClue: 'Mas Dimas menawarkan traktiran kopi lobi sambil berbagi catatan bertahan hidup & etika kantor Jepang (敬語).',
    choices: [
      {
        id: 'dimas_mentor_talk',
        label: 'Ngobrol akrab & catat tips 敬語 + perpanjangan visa (ビザ更新) (+¥1.000 Traktiran)',
        setFlags: ['met_mas_dimas'],
        outcomeTitle: 'Punya Kakak Senior di Negeri Sakura!',
        outcomeText:
          'Mas Dimas menyelipkan voucher makan ¥1.000 ke tanganmu: "Buat jajan ramen atau belanja supermarket ya! Nomor ponselku sudah kumasukkan ke kontakmu, kapan-kapan ketemuan di Taman Sakura!"',
        diaryNote: 'Bertemu Mas Dimas di lobi Menara Perkantoran Sakura — senior perantau Indonesia yang super suportif!',
        learnVocabIds: ['keigo', 'biza', 'otsukaresama'],
        deltas: { yen: 1000, mental: 18, bahasaXp: 16, bondDimas: 35 },
      },
      {
        id: 'dimas_jp_keigo',
        label: '🗣️ Latihan salam sopan Jepang langsung di depan Mas Dimas (+XP & Relasi Ekstra!)',
        requiresScript: 'hiragana',
        jpResponseText: '「おはようございます！よろしくおねがいします！」 (Selamat pagi! Mohon bimbingannya!)',
        setFlags: ['met_mas_dimas', 'dimas_keigo_master'],
        outcomeTitle: 'Mas Dimas Tepuk Tangan Bangga!',
        outcomeText:
          '"Wih, pelafalan Hiragana kamu udah luwes banget, Ka! Kalau berani nyapa orang kantor pakai よろしくおねがいします kayak gitu, pasti cepat disukai atasan!" Mas Dimas mentraktirmu ¥1.200!',
        diaryNote: 'Berhasil menyapa Mas Dimas dengan salam sopan Jepang よろしくおねがいします di Menara Perkantoran!',
        learnVocabIds: ['yoroshiku', 'keigo', 'biza'],
        deltas: { yen: 1200, mental: 22, bahasaXp: 24, bondDimas: 38 },
      },
      {
        id: 'dimas_quick_coffee',
        label: 'Tukar kontak cepat & berjanji main ke Menara Kantor lagi saat luang',
        setFlags: ['met_mas_dimas'],
        outcomeTitle: 'Jaringan Perantau Indonesia Terbuka!',
        outcomeText:
          'Rasanya lega luar biasa mengetahui kamu tidak sendirian merantau di distrik ini. Mas Dimas melambaikan tangan sebelum naik lift: "Semangat terus, Ka!"',
        diaryNote: 'Berkenalan & bertukar kontak dengan Mas Dimas di Menara Perkantoran Sakura.',
        learnVocabIds: ['keigo', 'otsukaresama'],
        deltas: { mental: 14, bahasaXp: 12, bondDimas: 24 },
      },
    ],
  },

  boutique_rina: {
    id: 'side_boutique_rina',
    location: 'side',
    icon: '👩🏻‍🎨',
    speaker: 'Rina (Desainer Muda di Butik Pakaian)',
    title: 'Side Story — Gaya Tokyo & Pelajaran Bahasa Santai (タメ口)',
    narrative:
      'Saat kamu bercermin di Butik Pakaian Sakura, seorang mahasiswi desain berjaket pastel tersenyum ramah: "Eh, warna jaket itu cocok banget! Kamu tetangga baru di Sakura-sou ya? Aku Rina! Kalau sama aku nggak usah terlalu kaku pakai bahasa kantor ya!"',
    jpQuote: 'すごい似合ってる！私には「敬語」じゃなくて「タメ口」でいいよ！',
    vocabIds: ['tameguchi', 'keigo', 'osusume'],
    contextClue: 'Rina menjelaskan bahwa di Jepang ada bahasa formal (敬語) untuk atasan/kasir dan bahasa santai (タメ口) untuk teman dekat.',
    choices: [
      {
        id: 'rina_style_chat',
        label: 'Tanya rekomendasi gaya Tokyo ke Rina & latihan sapaan santai',
        setFlags: ['met_rina'],
        outcomeTitle: 'Sahabat Lokal Baru: Rina!',
        outcomeText:
          'Rina langsung merekomendasikan warna pakaian hangat khas Tokyo dan mengirimkan alamat pameran sketsanya lewat Ponsel. "Nanti kalau ketemu di Taman Sakura, aku gambarin potretmu ya!"',
        diaryNote: 'Kenalan dengan Rina di Butik Pakaian Sakura — belajar beda 敬語 (sopan) & タメ口 (santai)!',
        learnVocabIds: ['tameguchi', 'keigo', 'osusume'],
        deltas: { mental: 16, bahasaXp: 18, bondRina: 34 },
      },
      {
        id: 'rina_jp_oshare',
        label: '🗣️ Balas dalam Bahasa Jepang santai: puji jaket Rina modis! (+XP & Relasi Ekstra!)',
        requiresScript: 'hiragana',
        jpResponseText: '「ありがとう！りなさんもおしゃれだね！」 (Makasih! Gaya Rina juga keren banget!)',
        setFlags: ['met_rina', 'rina_tameguchi_buddy'],
        outcomeTitle: 'Rina Kagum dengan Bahasa Santaimu!',
        outcomeText:
          'Mata Rina berbinar: "Eh serius kamu baru belajar?! Keren banget, alami banget nadanya!" Ia langsung mencatat namamu sebagai teman nongkrong favoritnya di Sakura.',
        diaryNote: 'Memuji gaya Rina dengan kata おしゃれ dalam bahasa santai Jepang — Rina langsung akrab!',
        learnVocabIds: ['oshare', 'tameguchi', 'osusume'],
        deltas: { mental: 20, bahasaXp: 24, bondRina: 38 },
      },
      {
        id: 'rina_polite_smile',
        label: 'Tersenyum ramah & berterima kasih dengan bahasa sopan dulu',
        setFlags: ['met_rina'],
        outcomeTitle: 'Perkenalan Hangat di Butik',
        outcomeText:
          'Rina terkekeh ramah: "Pelan-pelan saja kok! Senang kenalan sama kamu, Raka!"',
        diaryNote: 'Berkenalan dengan Rina saat berkunjung ke Butik Pakaian Sakura.',
        learnVocabIds: ['tameguchi', 'osusume'],
        deltas: { mental: 12, bahasaXp: 12, bondRina: 22 },
      },
    ],
  },

  supermarket_obaa: {
    id: 'side_supermarket_obaa',
    location: 'side',
    icon: '🛒',
    speaker: 'Nenek Pembeli di Supermarket Sakura',
    title: 'Side Story — Tangan Kecil yang Menolong di Rak Atas',
    narrative:
      'Di lorong Supermarket Sakura, seorang nenek mungil berusaha menggapai botol kecap manis di rak paling atas. Tanpa ragu kamu melangkah mendekat dan membantu mengambilkannya dengan kedua tangan.',
    jpQuote: 'まあ、本当に「助かりました」！これ、「おいしい」から食べてね！',
    vocabIds: ['tasukarimashita', 'oishii'],
    contextClue: 'Nenek itu menunduk penuh syukur sambil mengucapkan 助かりました (Sangat terbantu!) dan memberimu apel segar.',
    choices: [
      {
        id: 'help_supermarket_obaa',
        label: 'Tersenyum tulus: "Iie, daijoubu desu!" (Tidak apa-apa, sama-sama!)',
        setFlags: ['helped_obaa_supermarket'],
        outcomeTitle: 'Kebaikan Sederhana Tanpa Batas Bahasa!',
        outcomeText:
          'Nenek itu tersenyum berkaca-kaca dan kasir supermarket ikut memberimu kupon belanja ¥350! Ternyata kebaikan tulus selalu dipahami bahkan saat bahasamu masih terus bertumbuh.',
        diaryNote: 'Menolong nenek mengambil barang di Supermarket Sakura — menerima ucapan tulus 助かりました!',
        learnVocabIds: ['tasukarimashita', 'oishii', 'daijoubu'],
        deltas: { yen: 350, mental: 16, bahasaXp: 16, bondHana: 14 },
      },
    ],
  },

  // === 4 SIDE-STORY GEDUNG IKONIK BARU (v0.18) ===
  sento_rain: {
    id: 'side_sento_rain',
    location: 'side',
    icon: '♨️',
    speaker: 'Bapak Penjaga Sento Sakura',
    title: 'Side Story — Etika Pemandian Air Panas (温泉 / お風呂)',
    narrative:
      'Uap hangat beraroma kayu hinoki menyambutmu di Sento Sakura. Bapak penjaga di meja tinggi tersenyum ramah saat tahu ini kali pertamamu berendam di pemandian umum Jepang, lalu menjelaskan etika emasnya: bilas tubuh sampai bersih dulu dan jangan celupkan handuk kecil ke dalam bak!',
    jpQuote: '日本の「温泉」や「お風呂」は最高だよ！ゆっくり疲れを取ってね。',
    vocabIds: ['onsen', 'otsukaresama'],
    contextClue: 'Berendam di air hangat setelah lelah bekerja adalah rahasia warga lokal Jepang untuk memulihkan pikiran!',
    choices: [
      {
        id: 'sento_follow_etiquette',
        label: 'Ikuti seluruh etika bilas dengan rapi lalu berendam santai (+35 Mental, +22 Energi!)',
        setFlags: ['sento_relaxed'],
        outcomeTitle: 'Penat Merantau Luruh di Air Hangat!',
        outcomeText:
          'Begitu keluar dengan segelas susu botol dingin di tangan, pundakmu terasa ringan luar biasa! Bapak penjaga tertawa senang: "Sekarang kamu sudah jago tata krama Sento!"',
        diaryNote: 'Pertama kali berendam di Sento Sakura sambil mempelajari etika pemandian air panas (温泉)!',
        learnVocabIds: ['onsen', 'gyuunyuu'],
        deltas: { mental: 35, energi: 22, kesehatan: 10, bahasaXp: 16 },
      },
    ],
  },

  postoffice_letter: {
    id: 'side_postoffice_letter',
    location: 'side',
    icon: '📮',
    speaker: 'Petugas Kantor Pos Sakura',
    title: 'Side Story — Kartu Pos Sakura Pertama untuk Ibu (手紙)',
    narrative:
      'Di rak Kantor Pos Sakura, matamu tertuju pada kartu pos bergambar Jembatan Merah dan bunga sakura mekar. Tiba-tiba terlintas ide hangat: mengirim surat tulisan tangan (手紙) pertama dari Jepang ke alamat rumah Ibu di Indonesia!',
    jpQuote: 'お母さんへの「手紙」ですか？桜の切手、とても素敵ですよ！',
    vocabIds: ['tegami', 'kazoku'],
    contextClue: 'Petugas Kantor Pos menawarkan perangko edisi bunga sakura seharga hanya ¥200 untuk pengiriman udara ke Indonesia.',
    choices: [
      {
        id: 'send_sakura_postcard',
        label: 'Tulis pesan haru + 1 kalimat Jepang di kartu pos & kirim ke Ibu (¥200, +22 Bond Ibu!)',
        requiresYen: 200,
        setFlags: ['sent_sakura_postcard'],
        outcomeTitle: 'Kartu Pos Sakura Meluncur ke Indonesia!',
        outcomeText:
          'Kamu menyelipkan kalimat "おかあさん、ありがとう！" di pojok kartu pos lalu memasukkannya ke kotak merah Kantor Pos. Rasanya hangat membayangkan senyum Ibu saat menerimanya nanti!',
        diaryNote: 'Mengirim kartu pos Sakura tulisan tangan (手紙) pertama dari Jepang untuk Ibu di Indonesia!',
        learnVocabIds: ['tegami', 'kazoku', 'arigatou'],
        deltas: { yen: -200, mental: 22, bahasaXp: 16, bondIbu: 22 },
      },
      {
        id: 'keep_postcard_memo',
        label: 'Simpan info cara kirim pos untuk nanti & pelajari kosakata loket dulu (Gratis)',
        outcomeTitle: 'Tahu Cara Kirim Surat Internasional!',
        outcomeText:
          'Petugas Kantor Pos menjelaskan cara menulis alamat pengiriman luar negeri dengan sabar. Ilmu baru yang sangat berguna!',
        learnVocabIds: ['tegami'],
        deltas: { mental: 8, bahasaXp: 12 },
      },
    ],
  },

  bookstore_manga: {
    id: 'side_bookstore_manga',
    location: 'side',
    icon: '📚',
    speaker: 'Pemilik Toko Buku Aoyama',
    title: 'Side Story — Rahasia Belajar Jepang lewat Komik (漫画)',
    narrative:
      'Melihatmu tekun memandangi rak buku bahasa Jepang, pemilik Toko Buku Aoyama yang berkacamata mendekat sambil tersenyum. "Kalau bosan baca buku teks kaku, coba baca 漫画 (manga) yang punya furigana kecil di samping kanjinya! Belajar (勉強) jadi jauh lebih seru!"',
    jpQuote: '「漫画」で楽しく「勉強」するのが一番長続きしますよ！',
    vocabIds: ['manga', 'benkyou', 'osusume'],
    contextClue: 'Furigana adalah huruf Hiragana kecil di atas Kanji—sangat membantu perantau yang baru lulus Hiragana!',
    choices: [
      {
        id: 'read_manga_tip',
        label: '🗣️ Coba baca 1 halaman komik pemula di tempat bersama pemilik toko (+24 XP Bahasa!)',
        requiresScript: 'hiragana',
        jpResponseText: '「あ、ひらがなが読めます！すごく面白いです！」 (Wah, aku bisa baca hiragananya! Seru banget!)',
        setFlags: ['bookstore_regular'],
        outcomeTitle: 'Momen "Aha!": Bisa Membaca Manga Asli Jepang!',
        outcomeText:
          'Pemilik toko bertepuk tangan kecil: "Hebat! Kamu sudah bisa membaca dialog komik Jepang sendiri!" Ia memberimu pembatas buku bertema Sakura sebagai hadiah semangat.',
        diaryNote: 'Untuk pertama kalinya bisa membaca halaman komik Jepang (漫画) di Toko Buku Aoyama!',
        learnVocabIds: ['manga', 'benkyou', 'osusume'],
        deltas: { mental: 20, bahasaXp: 24, bondHana: 8 },
      },
      {
        id: 'ask_beginner_book',
        label: 'Catat rekomendasi buku belajar pemula & ucapkan terima kasih (+16 XP Bahasa)',
        setFlags: ['bookstore_regular'],
        outcomeTitle: 'Daftar Bacaan Pemula Tercatat!',
        outcomeText:
          'Pemilik toko menuliskan 3 judul manga ringan dengan furigana penuh untuk kamu baca pelan-pelan.',
        diaryNote: 'Mendapat rekomendasi komik belajar bahasa Jepang (漫画) dari pemilik Toko Buku Aoyama.',
        learnVocabIds: ['manga', 'benkyou'],
        deltas: { mental: 12, bahasaXp: 16 },
      },
    ],
  },

  station_tourist: {
    id: 'side_station_tourist',
    location: 'side',
    icon: '🚉',
    speaker: 'Turis Asing yang Kebingungan di Mesin Tiket',
    title: 'Side Story — Momen "Aha!": Kini Kamu yang Menolong di Stasiun!',
    narrative:
      'Di depan mesin tiket Stasiun Sakura, seorang pelancong baru tampak panik memandangi layar penuh huruf Jepang—persis seperti dirimu di hari pertama tiba! Kamu langsung teringat arti 切符 (tiket), 出口 (pintu keluar), dan 乗り換え (transit).',
    jpQuote: '「切符」の買い方と「出口」の場所、教えてくれて助かりました！',
    vocabIds: ['kippu', 'deguchi', 'norikae'],
    contextClue: 'Inilah momen pembuktian perkembangan bahasa Jepangmu: dari perantau yang dulu bingung, kini bisa membantu orang lain!',
    choices: [
      {
        id: 'help_tourist_jp',
        label: '🗣️ Bantu belikan tiket & jelaskan jalur transit dengan lancar (+¥1.000 & +26 XP!)',
        requiresScript: 'hiragana',
        jpResponseText: '「だいじょうぶですよ！切符はここ、出口はあちらです！」 (Tenang saja! Tiket di sini, pintu keluar sebelah sana!)',
        setFlags: ['helped_station_tourist'],
        outcomeTitle: 'Rasa Percaya Diri Perantau Meledak!',
        outcomeText:
          'Turis itu terharu berterima kasih dan memberimu sekotak oleh-oleh serta traktiran kopi ¥1.000! Di dalam hati kamu tersenyum lebar: "Ternyata aku sudah melangkah sejauh ini di Jepang!"',
        diaryNote: 'Momen membanggakan di Stasiun Sakura: berhasil menolong turis asing membaca mesin tiket & jalur transit!',
        learnVocabIds: ['kippu', 'deguchi', 'norikae', 'tasukarimashita'],
        deltas: { yen: 1000, mental: 26, bahasaXp: 26 },
      },
      {
        id: 'help_tourist_gesture',
        label: 'Bantu arahkan tombol mesin tiket pakai isyarat tangan ramah (+16 Mental & +16 XP)',
        setFlags: ['helped_station_tourist'],
        outcomeTitle: 'Membantu Sesama Pendatang Baru',
        outcomeText:
          'Dengan sabar kamu menunjuk tombol layar hingga tiketnya tercetak. Petugas stasiun ikut mengacungkan jempol padamu!',
        diaryNote: 'Menolong pendatang baru membeli tiket di Stasiun Sakura.',
        learnVocabIds: ['kippu', 'deguchi'],
        deltas: { mental: 16, bahasaXp: 16 },
      },
    ],
  },
};

// === 4 EVENT KARIER EKSKLUSIF PEKERJA VS FREELANCE (MINGGU 1 & 2 · v0.18) ===
export const CAREER_STORY_EVENTS: StoryEvent[] = [
  {
    id: 'career_pekerja_w1',
    dayTrigger: 2,
    pathFilter: 'pekerja',
    location: 'career',
    townTarget: 'town_warehouse',
    icon: '📦',
    speaker: 'Senpai Sato (Jalur Pekerja · Minggu 1)',
    title: 'Cerita Jalur Pekerja — Ujian Shift Pertama Gudang Sato',
    narrative:
      'Sebelum shift gudang dimulai, sebuah truk ekspres tiba membawa tumpukan kotak bertulisan Kanji tebal. Senpai Sato melirikmu sambil tersenyum menguji: "Hari ini paket dingin (冷蔵) dan mudah pecah (割れ物) datang bersamaan. Siap buktikan kamu bisa diandalkan, pemagang baru (新人)?"',
    jpQuote: '「新人」さん、最初はゆっくり「確認」しながら行こう！',
    vocabIds: ['shinjin', 'kakunin', 'waremono'],
    contextClue: 'Di dunia kerja Jepang, ketelitian (確認) lebih dihargai daripada terburu-buru tapi salah!',
    choices: [
      {
        id: 'pekerja_w1_careful',
        label: 'Cek ulang tiap stiker paket dengan teliti & catat Kanji-nya (+¥800 Bonus & +18 Bond Sato)',
        setFlags: ['pekerja_diligent_start'],
        outcomeTitle: 'Kesan Pertama Gemilang di Gudang Sato!',
        outcomeText:
          'Nol paket salah zona! Senpai Sato mengangguk mantap dan langsung menambah uang makan siang ¥800 ke amplop gajimu.',
        diaryNote: 'Berhasil melewati ujian shift penuh pertama di Gudang Sato tanpa satu pun kesalahan sortir!',
        learnVocabIds: ['shinjin', 'kakunin', 'waremono'],
        deltas: { yen: 800, mental: 14, bahasaXp: 18, bondMentor: 18 },
      },
    ],
  },
  {
    id: 'career_pekerja_w2',
    dayTrigger: 6,
    pathFilter: 'pekerja',
    location: 'career',
    townTarget: 'town_warehouse',
    icon: '⏱️',
    speaker: 'Senpai Sato (Jalur Pekerja · Minggu 2)',
    title: 'Cerita Jalur Pekerja — Dilema Lembur Akhir Pekan',
    narrative:
      'Menjelang akhir pekan, kiriman mendesak (至急) membludak! Senpai Sato menawarkan lembur 2 jam dengan bayaran ekstra ¥2.400, tetapi ia juga mengingatkan agar kamu jujur jika badanmu sedang kelelahan.',
    jpQuote: '「至急」の荷物が多いんだ。無理しなくて「大丈夫」だよ？',
    vocabIds: ['shikyuu', 'daijoubu', 'otsukaresama'],
    contextClue: 'Pilihan nyata pekerja rantau: kejar bonus lembur untuk sewa kamar, atau jaga stamina kesehatan!',
    choices: [
      {
        id: 'pekerja_w2_overtime',
        label: 'Ambil lembur 2 jam penuh semangat! (+¥2.400, -18 Energi, +22 Bond Sato)',
        setFlags: ['pekerja_overtime_hero'],
        outcomeTitle: 'Andalan Baru Tim Logistik Sakura!',
        outcomeText:
          'Kerja kerasmu menyelamatkan jadwal pengiriman sore! Seluruh rekan gudang menyapamu serempak: "Otsukaresama desu!"',
        diaryNote: 'Mengambil lembur kiriman mendesak (至急) bersama Senpai Sato — mendapat kepercayaan penuh tim!',
        learnVocabIds: ['shikyuu', 'otsukaresama'],
        deltas: { yen: 2400, energi: -18, mental: 12, bahasaXp: 16, bondMentor: 22 },
      },
      {
        id: 'pekerja_w2_balance',
        label: 'Bantu rapikan 30 menit lalu pulang jaga kesehatan (+¥900, +12 Mental)',
        setFlags: ['pekerja_healthy_balance'],
        outcomeTitle: 'Dewasa Menjaga Batas Stamina',
        outcomeText:
          'Senpai Sato justru menghargai kejujuranmu: "Pekerja hebat tahu kapan harus istirahat. Terima kasih sudah membantu!"',
        diaryNote: 'Memilih menjaga keseimbangan energi saat tawaran lembur — dihargai Senpai Sato.',
        learnVocabIds: ['shikyuu', 'daijoubu'],
        deltas: { yen: 900, mental: 14, kesehatan: 8, bahasaXp: 12, bondMentor: 14 },
      },
    ],
  },
  {
    id: 'career_freelance_w1',
    dayTrigger: 2,
    pathFilter: 'freelance',
    location: 'career',
    townTarget: 'town_cafe',
    icon: '🎨',
    speaker: 'Ibu Tanaka (Jalur Freelance · Minggu 1)',
    title: 'Cerita Jalur Freelance — Klien Lokal Pertama di Kafe Kissa',
    narrative:
      'Di meja sudut Kafe Kissa, Ibu Tanaka memperkenalkanmu kepada pemilik Toko Roti Pan-ya yang sedang mencari desainer untuk poster promo roti melon! "Ini kesempatan pertamamu membangun portofolio di Tokyo, Raka!" bisik Ibu Tanaka.',
    jpQuote: '「シンプル」で温かみのあるポスター、作ってもらえますか？',
    vocabIds: ['shinpuru', 'osusume', 'yoroshiku'],
    contextClue: 'Klien meminta desain yang シンプル (minimalis) dan hangat agar roti barunya terlihat menggugah selera!',
    choices: [
      {
        id: 'freelance_w1_pitch',
        label: 'Buat sketsa cepat di tempat & presentasikan konsepnya (+¥1.200 DP & +20 Bond Tanaka)',
        setFlags: ['freelance_first_local_client'],
        outcomeTitle: 'Klien Lokal Pertama Langsung Deal!',
        outcomeText:
          'Pemilik Toko Roti terpukau dengan sketsa tanganmu dan langsung membayar uang muka ¥1.200! Ibu Tanaka tersenyum bangga melihat keberanianmu.',
        diaryNote: 'Berhasil meyakinkan klien lokal pertama (Toko Roti Pan-ya) lewat perkenalan Ibu Tanaka!',
        learnVocabIds: ['shinpuru', 'osusume', 'yoroshiku'],
        deltas: { yen: 1200, mental: 18, bahasaXp: 18, bondMentor: 20 },
      },
    ],
  },
  {
    id: 'career_freelance_w2',
    dayTrigger: 6,
    pathFilter: 'freelance',
    location: 'career',
    townTarget: 'town_cafe',
    icon: '💼',
    speaker: 'Ibu Tanaka (Jalur Freelance · Minggu 2)',
    title: 'Cerita Jalur Freelance — Negosiasi Harga & Percaya Diri',
    narrative:
      'Sebuah kedai teh di distrik sebelah meminta paket desain lengkap namun menawar harga sangat murah. Ibu Tanaka berbisik: "Sebagai kreator mandiri, kamu harus berani mengajukan penawaran (見積もり) yang adil sesuai kualitas kerjamu!"',
    jpQuote: '「丁寧」な仕事には、ちゃんとした「見積もり」を出して大丈夫よ！',
    vocabIds: ['mitsumori', 'teinei', 'shimekiri'],
    contextClue: 'Berani menghargai karya sendiri dengan sopan adalah pelajaran terpenting seorang freelancer di Jepang.',
    choices: [
      {
        id: 'freelance_w2_negotiate',
        label: 'Ajukan penawaran (見積もり) sopan dengan contoh portofolio terbaik (+¥2.600 & +22 Bond)',
        setFlags: ['freelance_pro_negotiator'],
        outcomeTitle: 'Negosiasi Sukses — Klien Menghargai Karyamu!',
        outcomeText:
          'Klien terkesan dengan ketelitian (丁寧) presentasimu dan langsung menyetujui tarif penuh ¥2.600! Kamu resmi naik kelas sebagai freelancer profesional.',
        diaryNote: 'Berhasil menegosiasikan tarif proyek secara profesional (見積もり) dengan bimbingan Ibu Tanaka!',
        learnVocabIds: ['mitsumori', 'teinei'],
        deltas: { yen: 2600, energi: -12, mental: 20, bahasaXp: 20, bondMentor: 22 },
      },
      {
        id: 'freelance_w2_quick',
        label: 'Terima paket mini cepat agar jadwal tetap santai (+¥1.300 & +12 Mental)',
        setFlags: ['freelance_chill_pace'],
        outcomeTitle: 'Kerja Cepat Tanpa Stres',
        outcomeText:
          'Kamu menyepakati lingkup kerja lebih kecil sehingga tetap punya banyak waktu luang untuk belajar bahasa dan menjelajah Tokyo.',
        diaryNote: 'Menegosiasikan lingkup proyek mini yang ringan demi menjaga waktu belajar & istirahat.',
        learnVocabIds: ['mitsumori', 'shimekiri'],
        deltas: { yen: 1300, mental: 14, bahasaXp: 14, bondMentor: 14 },
      },
    ],
  },
];

export function getPendingCareerStoryEvent(state: {
  day: number;
  path: 'belum_pilih' | 'pekerja' | 'freelance';
  seenEvents: string[];
}): StoryEvent | null {
  return (
    CAREER_STORY_EVENTS.find(
      (ev) =>
        ev.pathFilter === state.path &&
        typeof ev.dayTrigger === 'number' &&
        state.day >= ev.dayTrigger &&
        !state.seenEvents.includes(ev.id)
    ) ?? null
  );
}

// === 10 BOND EVENT BERTINGKAT UNTUK 6 NPC UTAMA (v0.15) ===
export const NPC_BOND_EVENTS: StoryEvent[] = [
  // --- KENJI (Lv.2 & Lv.3) ---
  {
    id: 'bond_kenji_2',
    location: 'bond',
    bondNpc: 'kenji',
    minBond: 35,
    bondTier: 2,
    townTarget: 'town_park',
    icon: '🧑🏻',
    speaker: 'Kenji · Relasi Lv.2 (Akrab)',
    title: 'Cerita Relasi Kenji — Malam Kopi di Balkon Sakura-sou',
    narrative:
      'Kenji mengetuk pintu kamarmu sambil membawa dua kaleng kopi hangat dari vending machine. Di balkon kecil yang menghadap lampu-lampu Tokyo, ia bercerita bahwa 4 tahun lalu ia juga merantau sendirian dari Osaka tanpa mengenal siapa pun.',
    jpQuote: '俺も最初は寂しかったよ。「ありがとう」、ラカが隣にいてくれて嬉しい。',
    vocabIds: ['arigatou', 'koohii', 'tomodachi'],
    contextClue: 'Kenji bersyukur punya tetangga hangat seperti kamu dan membawakan 1 Onigiri Salmon untuk sarapan besok!',
    choices: [
      {
        id: 'kenji2_jp',
        label: '🗣️ Balas Bahasa Jepang: "Terima kasih Kenji, kamu teman terbaikku!" (+Hadiah Onigiri)',
        requiresScript: 'hiragana',
        jpResponseText: '「けんじさん、ありがとう！いい友達だよ！」 (Terima kasih Kenji, kamu teman yang baik!)',
        outcomeTitle: 'Persahabatan Tetangga Makin Erat!',
        outcomeText:
          'Kenji tertawa haru sambil menepuk pundakmu. Ia memberimu 1 Onigiri Salmon hangat: "Kalau butuh apa-apa soal apartemen, ketuk saja Kamar 202 kapan saja!"',
        diaryNote: 'Ngobrol malam di balkon bersama Kenji — ternyata ia dulu juga perantau dari Osaka!',
        learnVocabIds: ['arigatou', 'tomodachi', 'koohii'],
        rewardItems: [{ id: 'onigiri', name: 'Onigiri Salmon', jpId: 'onigiri', qty: 1, hungerRestore: 28, healthDelta: 2 }],
        deltas: { mental: 20, bahasaXp: 20, bondKenji: 18 },
      },
      {
        id: 'kenji2_listen',
        label: 'Dengarkan kisahnya dengan hangat & bertukar cerita soal kampung halaman (+Onigiri)',
        outcomeTitle: 'Hangatnya Obrolan Dua Perantau',
        outcomeText:
          'Angin malam Tokyo terasa jauh lebih lembut. Kenji menitipkan 1 Onigiri Salmon untuk bekal pagimu sebelum kembali ke Kamar 202.',
        diaryNote: 'Berbagi cerita kampung halaman dengan Kenji sambil minum kopi hangat di balkon.',
        learnVocabIds: ['arigatou', 'koohii'],
        rewardItems: [{ id: 'onigiri', name: 'Onigiri Salmon', jpId: 'onigiri', qty: 1, hungerRestore: 28, healthDelta: 2 }],
        deltas: { mental: 16, bahasaXp: 14, bondKenji: 14 },
      },
    ],
  },
  {
    id: 'bond_kenji_3',
    location: 'bond',
    bondNpc: 'kenji',
    minBond: 65,
    bondTier: 3,
    townTarget: 'town_park',
    icon: '🌟',
    speaker: 'Kenji · Relasi Lv.3 (Sahabat Karib)',
    title: 'Cerita Relasi Kenji — Kunci Cadangan & Sahabat Karib (親友)',
    narrative:
      'Sambil berjalan santai di tepi Sungai Sakura, Kenji menyerahkan kunci cadangan balkonnya padamu untuk menyiram tanaman saat ia dinas 2 hari. "Di Tokyo, menitipkan kunci ke seseorang itu tanda percaya penuh," ucapnya tersenyum tulus.',
    jpQuote: 'ラカはもう俺の「親友」だよ！これからもよろしくな！',
    vocabIds: ['shinyuu', 'yoroshiku'],
    contextClue: 'Kenji resmi menyebutmu 親友 (Shinyuu — Sahabat Karib)!',
    choices: [
      {
        id: 'kenji3_promise',
        label: '🗣️ Terima dengan bangga: "Serahkan padaku, sahabat (親友)!" (+¥1.500 Traktiran Ramen)',
        requiresScript: 'katakana',
        jpResponseText: '「まかせて！これからもよろしくおねがいします、親友！」 (Serahkan padaku! Mohon kerja samanya terus, sahabat!)',
        outcomeTitle: 'Ikatan Sahabat Karib (親友) Terjalin!',
        outcomeText:
          'Kenji langsung mentraktirmu voucher ramen ¥1.500 sambil tertawa lega. Kini Tokyo tidak lagi terasa sebagai kota asing—ada sahabat sejati di sebelah kamarmu!',
        diaryNote: 'Kenji menitipkan kunci cadangannya dan menyebutku 親友 (sahabat karib)!',
        learnVocabIds: ['shinyuu', 'yoroshiku', 'omoide'],
        deltas: { yen: 1500, mental: 26, bahasaXp: 24, bondKenji: 20 },
      },
      {
        id: 'kenji3_warm',
        label: 'Tersenyum terharu & berjanji menjaga tanamannya sebaik mungkin (+¥1.000)',
        outcomeTitle: 'Kepercayaan yang Menghangatkan Hati',
        outcomeText:
          'Kenji menepuk bahumu penuh rasa percaya dan menyelipkan voucher makan ¥1.000 sebagai ucapan terima kasih.',
        diaryNote: 'Dipercaya menjaga tanaman Kenji — sebuah kehormatan besar dari sahabat di Sakura-sou.',
        learnVocabIds: ['shinyuu', 'yoroshiku'],
        deltas: { yen: 1000, mental: 20, bahasaXp: 16, bondKenji: 15 },
      },
    ],
  },

  // --- MAS DIMAS (Lv.2 & Lv.3) ---
  {
    id: 'bond_dimas_2',
    location: 'bond',
    bondNpc: 'dimas',
    minBond: 35,
    bondTier: 2,
    townTarget: 'town_office',
    icon: '🇮🇩',
    speaker: 'Mas Dimas · Relasi Lv.2 (Akrab)',
    title: 'Cerita Relasi Mas Dimas — Rahasia Bertahan di Kantor Jepang',
    narrative:
      'Di ruang istirahat lantai 1 Menara Perkantoran Sakura, Mas Dimas membuka buku catatan lamanya yang penuh coretan Kanji. "Dulu aku juga sering dimarahin gara-gara salah baca jadwal, Ka. Nih, aku kasih catatan pintas + ongkos makan siang!"',
    jpQuote: '仕事は「確認」と「敬語」が命！焦らずコツコツ行こうぜ。',
    vocabIds: ['kakunin', 'keigo', 'biza'],
    contextClue: 'Mas Dimas membagi rahasia 確認 (cek ulang teliti) dan 敬語 (bahasa sopan) agar cepat dipercaya di Jepang!',
    choices: [
      {
        id: 'dimas2_jp',
        label: '🗣️ Catat dengan serius & ucapkan terima kasih ala kantor Jepang (+¥1.500 & +24 XP)',
        requiresScript: 'hiragana',
        jpResponseText: '「ありがとうございます！しっかり確認します！」 (Terima kasih banyak! Akan saya cek teliti!)',
        outcomeTitle: 'Ilmu Senior Perantau 3 Tahun!',
        outcomeText:
          'Mas Dimas mengacungkan dua jempol: "Gitu dong! Kamu cepat banget nangkepnya, Ka. Nih ambil ¥1.500 buat beli bahan masak bergizi di Supermarket!"',
        diaryNote: 'Mendapat buku catatan pintas kerja & etika kantor Jepang dari Mas Dimas di Menara Perkantoran.',
        learnVocabIds: ['kakunin', 'keigo', 'biza'],
        deltas: { yen: 1500, mental: 18, bahasaXp: 24, bondDimas: 20 },
      },
      {
        id: 'dimas2_chat',
        label: 'Ucapkan terima kasih hangat & tanyakan kabar keluarganya di Bandung (+¥1.200)',
        outcomeTitle: 'Rasa Persaudaraan di Perantauan',
        outcomeText:
          'Mas Dimas tersenyum rindu saat menceritakan keluarganya di Bandung, lalu menyerahkan ¥1.200 traktiran makan siang.',
        diaryNote: 'Berbagi cerita tentang keluarga di Indonesia bersama Mas Dimas di lobi Menara Sakura.',
        learnVocabIds: ['kakunin', 'keigo'],
        deltas: { yen: 1200, mental: 16, bahasaXp: 16, bondDimas: 16 },
      },
    ],
  },
  {
    id: 'bond_dimas_3',
    location: 'bond',
    bondNpc: 'dimas',
    minBond: 65,
    bondTier: 3,
    townTarget: 'town_office',
    icon: '🍛',
    speaker: 'Mas Dimas · Relasi Lv.3 (Kakak Angkat)',
    title: 'Cerita Relasi Mas Dimas — Malam Nasi Goreng & Komunitas Indo',
    narrative:
      'Mas Dimas mengundangmu makan malam nasi goreng bumbu kecap manis buatan sendiri! "Kangen banget kan rasa rumah? Kamu udah kayak adik sendiri buatku di Tokyo, Ka. Kapan pun butuh referensi kerja, bilang aja!"',
    jpQuote: '遠くても俺たちは「家族」みたいだね！「美味しい」って笑おう！',
    vocabIds: ['kazoku', 'oishii', 'yume'],
    contextClue: 'Masakan rumah yang hangat membuat rindu kampung terobati dan mengembalikan stamina penuh!',
    choices: [
      {
        id: 'dimas3_feast',
        label: 'Santap lahap sambil berjanji sama-sama sukses meraih impian (夢) (+40 Kenyang, +25 Mental!)',
        outcomeTitle: 'Keluarga Perantau di Negeri Sakura (家族)!',
        outcomeText:
          'Aroma kecap manis & bawang goreng bikin matamu berkaca-kaca bahagia. Perut kenyang, hati tenang, dan Mas Dimas memberimu 2 paket bahan dapur segar untuk dibawa pulang!',
        diaryNote: 'Makan malam nasi goreng bersama Mas Dimas — terasa seperti punya kakak kandung (家族) di Tokyo!',
        learnVocabIds: ['kazoku', 'oishii', 'yume'],
        rewardItems: [{ id: 'yasai', name: 'Paket Sayur Segar', jpId: 'yasai', qty: 2, hungerRestore: 22, healthDelta: 10 }],
        deltas: { lapar: 40, mental: 25, energi: 15, bahasaXp: 20, bondDimas: 22 },
      },
    ],
  },

  // --- RINA (Lv.2 & Lv.3) ---
  {
    id: 'bond_rina_2',
    location: 'bond',
    bondNpc: 'rina',
    minBond: 35,
    bondTier: 2,
    townTarget: 'town_clothing',
    icon: '👩🏻‍🎨',
    speaker: 'Rina · Relasi Lv.2 (Akrab)',
    title: 'Cerita Relasi Rina — Berburu Warna & Bahasa Gaul Anak Tokyo',
    narrative:
      'Di Butik Pakaian Sakura, Rina antusias menunjukkan katalog palet warna musim semi. "Raka, kamu punya selera warna yang hangat lho! Yuk latihan kata-kata kasual anak muda Tokyo biar makin nyambung sama teman sebaya!"',
    jpQuote: 'この色、めっちゃ「おしゃれ」だよ！ラカの「サイズ」にもぴったり！',
    vocabIds: ['oshare', 'saizu', 'tameguchi'],
    contextClue: 'Rina memuji pilihan warnamu sangat おしゃれ (modis) dan cocok dengan サイズ (ukuran) tubuhmu!',
    choices: [
      {
        id: 'rina2_jp',
        label: '🗣️ Coba komentar pakai Bahasa Santai Jepang (タメ口) (+24 XP & +22 Bond Rina!)',
        requiresScript: 'hiragana',
        jpResponseText: '「ほんと？すごくおしゃれだね！おすすめありがとう！」 (Serius? Keren banget! Makasih rekomendasinya!)',
        outcomeTitle: 'Rina Terkesan dengan Pelafalan Santaimu!',
        outcomeText:
          '"Wah, udah kayak mahasiswa Tokyo beneran!" Rina tertawa ceria dan menghadiahkanmu kupon diskon butik/jajan ¥1.000!',
        diaryNote: 'Belajar kata gaul おしゃれ & latihan bahasa santai bareng Rina di Butik Pakaian Sakura.',
        learnVocabIds: ['oshare', 'saizu', 'tameguchi'],
        deltas: { yen: 1000, mental: 20, bahasaXp: 24, bondRina: 22 },
      },
      {
        id: 'rina2_talk',
        label: 'Catat kosakata fashion baru sambil melihat sketsa desain Rina',
        outcomeTitle: 'Belajar Bahasa lewat Seni & Fashion',
        outcomeText:
          'Rina senang sekali punya teman diskusi dari luar negeri yang menghargai karyanya.',
        diaryNote: 'Melihat buku sketsa desain Rina dan mencatat kosakata fashion Jepang.',
        learnVocabIds: ['oshare', 'saizu'],
        deltas: { mental: 16, bahasaXp: 16, bondRina: 16 },
      },
    ],
  },
  {
    id: 'bond_rina_3',
    location: 'bond',
    bondNpc: 'rina',
    minBond: 65,
    bondTier: 3,
    townTarget: 'town_clothing',
    icon: '🖼️',
    speaker: 'Rina · Relasi Lv.3 (Sahabat Dekat)',
    title: 'Cerita Relasi Rina — Hadiah Sketsa Potret di Jembatan Merah',
    narrative:
      'Dengan pipi sedikit merona bangga, Rina menyerahkan bingkai kertas tebal berisi lukisan cat air: potret dirimu berdiri di Jembatan Merah Sakura dengan kelopak bunga beterbangan! "Ini hadiah kenang-kenangan (思い出) buat perantau paling gigih yang pernah kukenal!"',
    jpQuote: '東京の大切な「思い出」にしてね！ラカは最高の「友達」だよ！',
    vocabIds: ['omoide', 'tomodachi', 'yume'],
    contextClue: 'Rina mempersembahkan lukisan kenangan (思い出) agar kamu selalu ingat betapa berharganya perjalananmu di Tokyo.',
    choices: [
      {
        id: 'rina3_accept',
        label: '🗣️ Terima dengan haru: "Ini kenangan (思い出) terindahku di Tokyo!" (+28 Mental & +24 XP)',
        requiresScript: 'katakana',
        jpResponseText: '「一生の思い出だよ！本当にありがとう、りな！」 (Ini kenangan seumur hidup! Terima kasih banyak, Rina!)',
        outcomeTitle: 'Hadiah Kenangan Seumur Hidup (思い出)!',
        outcomeText:
          'Senyum Rina merekah secerah langit musim semi. Kamu memajang sketsa itu di dekat meja belajarmu sebagai pengingat persahabatan tulus lintas negara!',
        diaryNote: 'Menerima lukisan cat air potret diriku di Jembatan Merah dari Rina — 思い出 terindah di Tokyo!',
        learnVocabIds: ['omoide', 'shinyuu', 'yume'],
        deltas: { mental: 28, bahasaXp: 24, bondRina: 22 },
      },
      {
        id: 'rina3_smile',
        label: 'Ucapkan terima kasih penuh syukur & berfoto bersama memegang lukisannya',
        outcomeTitle: 'Potret Persahabatan Sakura',
        outcomeText:
          'Kalian berfoto bersama memegang lukisan cat air itu—momen hangat yang langsung kamu simpan di galeri ponsel.',
        diaryNote: 'Berfoto bersama Rina memegang hadiah sketsa Jembatan Merah Sakura.',
        learnVocabIds: ['omoide', 'shashin'],
        deltas: { mental: 22, bahasaXp: 16, bondRina: 16 },
      },
    ],
  },

  // --- OBAACHAN HANA (Lv.2 & Lv.3) ---
  {
    id: 'bond_hana_2',
    location: 'bond',
    bondNpc: 'hana',
    minBond: 35,
    bondTier: 2,
    townTarget: 'town_park',
    icon: '👵🏻',
    speaker: 'Obaachan Hana · Relasi Lv.2 (Akrab)',
    title: 'Cerita Relasi Obaachan Hana — Resep Sup Miso & Sayur Segar',
    narrative:
      'Obaachan Hana menunggumu di bangku dekat pohon sakura dengan tas kain berisi sayuran segar dan telur. "Anak muda yang tinggal sendiri harus rajin masak hangat (自炊) ya! Ini rahasia sup miso nenek—jangan lupa makan teratur!"',
    jpQuote: 'ちゃんと「自炊」してる？「卵」と「野菜」を持って帰りなさいね！',
    vocabIds: ['jisui', 'tamago', 'yasai'],
    contextClue: 'Obaachan Hana membekalimu Paket Sayur & Telur Segar gratis untuk dimasak di Dapur Mini kamar!',
    choices: [
      {
        id: 'hana2_receive',
        label: 'Tundukkan kepala hormat: "Arigatou gozaimasu, Obaachan!" (+Sayur & Telur Gratis!)',
        outcomeTitle: 'Bekal Kasih Sayang dari Nenek Sakura!',
        outcomeText:
          'Obaachan Hana tertawa lembut dan menepuk tanganmu hangat. Stok dapurmu kini penuh bahan segar untuk memasak Sup Hangat di kamar!',
        diaryNote: 'Diberi resep sup miso & sekantong sayur + telur segar oleh Obaachan Hana di Taman Sakura.',
        learnVocabIds: ['jisui', 'tamago', 'yasai'],
        rewardItems: [
          { id: 'yasai', name: 'Paket Sayur Segar', jpId: 'yasai', qty: 1, hungerRestore: 22, healthDelta: 10 },
          { id: 'tamago', name: 'Telur Ayam (卵)', jpId: 'tamago', qty: 1, hungerRestore: 14, healthDelta: 6 },
        ],
        deltas: { mental: 20, kesehatan: 8, bahasaXp: 16, bondHana: 20 },
      },
    ],
  },
  {
    id: 'bond_hana_3',
    location: 'bond',
    bondNpc: 'hana',
    minBond: 65,
    bondTier: 3,
    townTarget: 'town_park',
    icon: '🍵',
    speaker: 'Obaachan Hana · Relasi Lv.3 (Nenek Angkat)',
    title: 'Cerita Relasi Obaachan Hana — "Kamu Seperti Cucuku Sendiri"',
    narrative:
      'Sambil menuang teh hijau hangat di bawah kelopak sakura, Obaachan Hana bercerita bahwa cucunya kini bekerja jauh di luar negeri. "Melihatmu rajin menyapa setiap pagi dengan bahasa Jepang yang makin lancar, hati nenek terasa penuh lagi seperti bersama keluarga (家族)."',
    jpQuote: 'ラカちゃんがいると、本当に「家族」みたいで温かいよ。ありがとうね。',
    vocabIds: ['kazoku', 'arigatou', 'tadaima'],
    contextClue: 'Obaachan Hana menganggapmu seperti cucunya sendiri (家族 — keluarga) di Jepang!',
    choices: [
      {
        id: 'hana3_jp',
        label: '🗣️ Jawab hangat dalam Bahasa Jepang: "Aku pulang, Nenek (ただいま)!" (+28 Mental & +24 XP)',
        requiresScript: 'hiragana',
        jpResponseText: '「おばあちゃん、ただいま！いつもありがとうございます！」 (Nenek, aku pulang! Terima kasih selalu!)',
        outcomeTitle: 'Rumah Hangat di Hati Warga Sakura!',
        outcomeText:
          'Mata Obaachan Hana berbinar haru lalu menjawab: "Okaerinasai! (Selamat datang kembali di rumah!)" Untuk pertama kalinya, rindu kampung halaman berubah menjadi rasa syukur yang tenang.',
        diaryNote: 'Obaachan Hana menyebutku seperti cucunya sendiri (家族) dan menyambutku dengan "Okaerinasai!".',
        learnVocabIds: ['kazoku', 'tadaima', 'omoide'],
        deltas: { mental: 28, kesehatan: 10, bahasaXp: 24, bondHana: 24 },
      },
    ],
  },

  // --- MENTOR (Lv.2) ---
  {
    id: 'bond_mentor_2',
    location: 'bond',
    bondNpc: 'mentor',
    minBond: 35,
    bondTier: 2,
    townTarget: 'town_warehouse',
    icon: '🏅',
    speaker: 'Mentor Kerja (Senpai Sato / Ibu Tanaka) · Relasi Lv.2',
    title: 'Cerita Relasi Mentor — Apresiasi Diam-Diam atas Ketekunanmu',
    narrative:
      'Seusai jam sibuk, mentormu menghampiri dengan amplop kecil rapi. "Awalnya aku sempat khawatir kamu kesulitan karena bahasa Jepangmu masih nol. Tapi caramu mencatat setiap kosakata dan bekerja rapi (丁寧) membuat seluruh tim kagum!"',
    jpQuote: 'いつも「丁寧」な仕事ありがとう！これからも「よろしくお願いします」！',
    vocabIds: ['teinei', 'yoroshiku', 'otsukaresama'],
    contextClue: 'Mentormu memberi bonus apresiasi ¥2.000 atas ketelitian (丁寧) dan semangat belajarmu!',
    choices: [
      {
        id: 'mentor2_jp',
        label: '🗣️ Bungkuk sopan: "Otsukaresama desu! Mohon bimbingannya terus!" (+¥2.200 & +22 XP)',
        requiresScript: 'hiragana',
        jpResponseText: '「お疲れ様です！これからもよろしくおねがいします！」 (Terima kasih kerja kerasnya! Mohon bimbingannya terus!)',
        outcomeTitle: 'Kepercayaan Penuh dari Mentor Jepang!',
        outcomeText:
          'Mentormu tersenyum lebar—jarang sekali ia memuji sehangat ini! Bonus apresiasi ¥2.200 masuk ke tabunganmu dengan bangga.',
        diaryNote: 'Mendapat apresiasi langsung & bonus kerja ¥2.200 dari mentor karena ketelitian (丁寧) bekerja!',
        learnVocabIds: ['teinei', 'yoroshiku', 'otsukaresama'],
        deltas: { yen: 2200, mental: 20, bahasaXp: 22, bondMentor: 22 },
      },
      {
        id: 'mentor2_bow',
        label: 'Terima amplop apresiasi dengan kedua tangan & berjanji terus belajar (+¥2.000)',
        outcomeTitle: 'Langkah Mantap Menuju Profesional!',
        outcomeText:
          'Etika menerima dengan kedua tangan membuat mentormu mengangguk puas. Bonus ¥2.000 langsung menambah rasa aman jelang bayar sewa!',
        diaryNote: 'Menerima bonus apresiasi ¥2.000 dari mentor atas ketekunan selama bekerja.',
        learnVocabIds: ['teinei', 'otsukaresama'],
        deltas: { yen: 2000, mental: 16, bahasaXp: 15, bondMentor: 16 },
      },
    ],
  },

  // --- MENTOR LV.3 EKSKLUSIF PEKERJA (SENPAI SATO) ---
  {
    id: 'bond_sato_3',
    location: 'bond',
    pathFilter: 'pekerja',
    bondNpc: 'mentor',
    minBond: 65,
    bondTier: 3,
    townTarget: 'town_warehouse',
    icon: '🏆',
    speaker: 'Senpai Sato · Relasi Lv.3 (Puncak Jalur Pekerja)',
    title: 'Cerita Relasi Senpai Sato — Tawaran Staf Tetap (正社員)!',
    narrative:
      'Di depan papan jadwal Gudang Sakura, Senpai Sato menyerahkan surat rekomendasi resmi berkop perusahaan. "Dari hari pertama yang bahkan belum bisa baca Kanji stiker, sekarang kamu jadi andalan seluruh shift. Kalau kamu mau lanjut setelah minggu kedua, aku rekomendasikan kamu masuk jalur staf tetap (正社員)!"',
    jpQuote: 'ラカ君を「正社員」として推薦したいんだ。本当に頼りにしてるよ！',
    vocabIds: ['seishain', 'kakunin', 'yume'],
    contextClue: 'Pengakuan tertinggi dari Senpai Sato — tawaran rekomendasi staf tetap (正社員) di Jepang!',
    choices: [
      {
        id: 'sato3_accept',
        label: '🗣️ Bungkuk penuh hormat: "Terima kasih Senpai, saya akan terus bekerja keras!" (+¥3.000!)',
        requiresScript: 'katakana',
        jpResponseText: '「ありがとうございます！これからも一生懸命がんばります！」 (Terima kasih banyak! Saya akan terus berusaha sepenuh hati!)',
        setFlags: ['mentor_sato_pro'],
        outcomeTitle: 'Rekomendasi Staf Tetap (正社員) di Tangan!',
        outcomeText:
          'Senpai Sato tertawa bangga dan langsung mencairkan bonus prestasi ¥3.000! Masa depan kariermu di Jepang kini terbuka lebar.',
        diaryNote: 'Senpai Sato menuliskan surat rekomendasi staf tetap (正社員) untukku di Gudang Sakura!',
        learnVocabIds: ['seishain', 'yume', 'omoide'],
        deltas: { yen: 3000, mental: 28, bahasaXp: 26, bondMentor: 24 },
      },
      {
        id: 'sato3_grateful',
        label: 'Terima surat rekomendasi dengan haru & berjanji menjaga kepercayaan (+¥2.500)',
        setFlags: ['mentor_sato_pro'],
        outcomeTitle: 'Diakui Sepenuhnya di Dunia Kerja Jepang!',
        outcomeText:
          'Senpai Sato menepuk bahumu mantap sambil menyerahkan bonus kinerja ¥2.500.',
        diaryNote: 'Mendapat surat rekomendasi staf tetap (正社員) dari Senpai Sato!',
        learnVocabIds: ['seishain', 'otsukaresama'],
        deltas: { yen: 2500, mental: 24, bahasaXp: 18, bondMentor: 20 },
      },
    ],
  },

  // --- MENTOR LV.3 EKSKLUSIF FREELANCE (IBU TANAKA) ---
  {
    id: 'bond_tanaka_3',
    location: 'bond',
    pathFilter: 'freelance',
    bondNpc: 'mentor',
    minBond: 65,
    bondTier: 3,
    townTarget: 'town_cafe',
    icon: '🖼️',
    speaker: 'Ibu Tanaka · Relasi Lv.3 (Puncak Jalur Freelance)',
    title: 'Cerita Relasi Ibu Tanaka — Pameran Portofolio Mini di Kafe Kissa!',
    narrative:
      'Ibu Tanaka membersihkan satu dinding hangat di Kafe Kissa dan memajang seluruh poster serta desain buatanmu selama dua minggu ini! "Pelanggan tetap kami suka sekali gaya hangat karyamu, Raka. Mulai hari ini, Kafe Kissa resmi jadi galeri portofolio pertamamu di Tokyo!"',
    jpQuote: 'ラカさんの作品、みんな大好きよ！ここから大きな「夢」を叶えてね！',
    vocabIds: ['yume', 'omoide', 'wafuu'],
    contextClue: 'Karya desainmu kini dipajang resmi di Kafe Kissa dan menarik pesanan baru dari warga sekitar!',
    choices: [
      {
        id: 'tanaka3_celebrate',
        label: '🗣️ Ucapkan terima kasih penuh syukur & pajang karya andalanmu! (+¥3.200 Komisi!)',
        requiresScript: 'katakana',
        jpResponseText: '「田中さん、本当にありがとうございます！最高の思い出です！」 (Ibu Tanaka, terima kasih banyak! Ini kenangan terbaik!)',
        setFlags: ['mentor_tanaka_expo'],
        outcomeTitle: 'Galeri Portofolio Pertama di Tokyo Resmi Dibuka!',
        outcomeText:
          'Dua pelanggan kafe langsung memesan ilustrasi kartu nama dengan bayaran ¥3.200! Senyum bangga Ibu Tanaka membuat hatimu penuh haru.',
        diaryNote: 'Ibu Tanaka membuka pameran portofolio mini karyaku di dinding Kafe Kissa Tokyo!',
        learnVocabIds: ['omoide', 'yume', 'wafuu'],
        deltas: { yen: 3200, mental: 30, bahasaXp: 26, bondMentor: 24 },
      },
      {
        id: 'tanaka3_warm',
        label: 'Foto sudut pameran portofoliomu dengan haru untuk dikirim ke Ibu (+¥2.600)',
        setFlags: ['mentor_tanaka_expo'],
        outcomeTitle: 'Namamu Mulai Dikenal sebagai Kreator Sakura!',
        outcomeText:
          'Ibu Tanaka menyeduhkan kopi spesial gratis sementara pesanan lokal senilai ¥2.600 masuk ke catatan proyekmu.',
        diaryNote: 'Karya desainku resmi dipajang di Kafe Kissa milik Ibu Tanaka!',
        learnVocabIds: ['omoide', 'shashin'],
        deltas: { yen: 2600, mental: 24, bahasaXp: 18, bondMentor: 20 },
      },
    ],
  },

  // --- IBU (Lv.2 & Lv.3 via Ponsel) ---
  {
    id: 'bond_ibu_2',
    location: 'bond',
    bondNpc: 'ibu',
    minBond: 70,
    bondTier: 2,
    icon: '💌',
    speaker: 'Ibu (Video Call dari Indonesia) · Relasi Lv.2',
    title: 'Cerita Relasi Ibu — "Ibu Bangga Mendengar Bahasa Jepangmu, Nak!"',
    narrative:
      'Malam ini Ibu menelepon video lebih lama dari biasanya. Ia menunjukkan foto kamarmu yang pernah kamu kirim dan tertawa senang mendengar kamu sudah bisa menyapa tetangga serta membaca Hiragana. "Ibu simpan semua ceritamu di hati, Nak. Sehat-sehat terus ya di negeri orang."',
    jpQuote: '離れていても「家族」の絆はいつも一緒。「夢」を応援してるよ！',
    vocabIds: ['kazoku', 'yume', 'omoide'],
    contextClue: 'Meski terpisah ribuan kilometer, doa keluarga (家族) adalah bahan bakar terkuat untuk mengejar impian (夢).',
    choices: [
      {
        id: 'ibu2_promise',
        label: 'Janji terus jaga kesehatan, rajin belajar & kirim kabar bahagia tiap minggu (+30 Mental!)',
        outcomeTitle: 'Hati Penuh Kekuatan dari Doa Ibu!',
        outcomeText:
          'Semua lelah selama merantau luruh seketika mendengar tawa lega Ibu di layar ponsel. Semangatmu menyala penuh untuk menaklukkan minggu ini!',
        diaryNote: 'Video call panjang penuh haru bersama Ibu — doa keluarga (家族) membuat hatiku tenang dan kuat.',
        learnVocabIds: ['kazoku', 'yume', 'omoide'],
        deltas: { mental: 30, energi: 15, bahasaXp: 16, bondIbu: 15 },
      },
    ],
  },
  {
    id: 'bond_ibu_3',
    location: 'bond',
    bondNpc: 'ibu',
    minBond: 85,
    bondTier: 3,
    icon: '📦',
    speaker: 'Ibu (Pesan Suara & Paket Rindu) · Relasi Lv.3',
    title: 'Cerita Relasi Ibu — Paket Rindu & Surat Doa dari Rumah (手紙)',
    narrative:
      'Pagi ini sebuah kotak paket dari Indonesia tiba di depan pintu Sakura-sou! Di dalamnya ada bumbu dapur favorit, surat tulisan tangan Ibu (手紙), dan pesan suara yang membuat matamu berkaca-kaca: "Nak, lihat betapa dewasanya kamu sekarang. Ke mana pun langkahmu melangkah, rumah selalu menunggumu dengan bangga."',
    jpQuote: '大切な「手紙」と「家族」の愛。いつまでもあなたの味方だよ！',
    vocabIds: ['tegami', 'kazoku', 'omoide'],
    contextClue: 'Paket penuh kasih sayang dari Ibu memulihkan energi, kesehatan, dan menambah bahan masak di dapur!',
    choices: [
      {
        id: 'ibu3_embrace',
        label: 'Peluk surat Ibu & rekam balasan video penuh terima kasih (+35 Mental, +Bekal Dapur!)',
        setFlags: ['ibu_deep_promise'],
        outcomeTitle: 'Cinta Keluarga Menembus Ribuan Kilometer (家族)!',
        outcomeText:
          'Kamu langsung memasak hangat dengan bumbu kiriman rumah sambil tersenyum penuh syukur. Tidak ada tantangan di Tokyo yang terasa terlalu berat lagi!',
        diaryNote: 'Menerima paket bumbu rumah & surat tulisan tangan (手紙) dari Ibu di Apartemen Sakura-sou!',
        learnVocabIds: ['tegami', 'kazoku', 'omoide'],
        rewardItems: [
          { id: 'onigiri', name: 'Onigiri Salmon', jpId: 'onigiri', qty: 2, hungerRestore: 28, healthDelta: 2 },
          { id: 'yasai', name: 'Paket Sayur Segar', jpId: 'yasai', qty: 1, hungerRestore: 22, healthDelta: 10 },
        ],
        deltas: { mental: 35, energi: 20, kesehatan: 15, bahasaXp: 20, bondIbu: 15 },
      },
    ],
  },
];

export function getAvailableBondEvents(state: {
  path?: 'belum_pilih' | 'pekerja' | 'freelance';
  bonds: Record<'kenji' | 'mentor' | 'ibu' | 'hana' | 'dimas' | 'rina', number>;
  seenEvents: string[];
}): StoryEvent[] {
  return NPC_BOND_EVENTS.filter((ev) => {
    if (!ev.bondNpc || typeof ev.minBond !== 'number') return false;
    if (state.seenEvents.includes(ev.id)) return false;
    if (ev.pathFilter && ev.pathFilter !== 'all' && state.path && ev.pathFilter !== state.path) return false;
    return state.bonds[ev.bondNpc] >= ev.minBond;
  });
}

export function getNpcAvailableBondEvent(
  state: {
    path?: 'belum_pilih' | 'pekerja' | 'freelance';
    bonds: Record<'kenji' | 'mentor' | 'ibu' | 'hana' | 'dimas' | 'rina', number>;
    seenEvents: string[];
  },
  npcId: 'kenji' | 'mentor' | 'ibu' | 'hana' | 'dimas' | 'rina'
): StoryEvent | null {
  return (
    NPC_BOND_EVENTS.find(
      (ev) =>
        ev.bondNpc === npcId &&
        typeof ev.minBond === 'number' &&
        (!ev.pathFilter || ev.pathFilter === 'all' || !state.path || ev.pathFilter === state.path) &&
        state.bonds[npcId] >= ev.minBond &&
        !state.seenEvents.includes(ev.id)
    ) ?? null
  );
}

export const STORY_FLAG_LABELS: Record<string, string> = {
  festival_kenji_hana: '🏮 Merayakan Festival Lentera bersama Kenji & Obaachan Hana',
  festival_rina: '🏮 Menikmati malam Festival Lentera & sketsa bersama Rina',
  festival_dimas: '🏮 Kulineran & foto Festival Lentera bersama Mas Dimas',
  dimas_keigo_master: '🗣️ Memukau Mas Dimas dengan salam sopan Jepang (敬語)',
  rina_tameguchi_buddy: '🎨 Akrab berbahasa santai Tokyo (タメ口) bersama Rina',
  helped_obaa_supermarket: '🛒 Menolong nenek di rak atas Supermarket Sakura',
  sento_relaxed: '♨️ Menguasai etika pemandian air panas di Sento Sakura',
  sent_sakura_postcard: '📮 Mengirim kartu pos Sakura tulisan tangan (手紙) ke Ibu',
  bookstore_regular: '📚 Membaca halaman komik Jepang (漫画) di Toko Buku Aoyama',
  helped_station_tourist: '🚉 Momen "Aha!": Menolong turis asing di mesin tiket Stasiun Sakura',
  pekerja_overtime_hero: '📦 Menjadi andalan lembur mendesak tim Gudang Senpai Sato',
  freelance_pro_negotiator: '💼 Sukses menegosiasikan tarif proyek lokal bersama Ibu Tanaka',
  mentor_sato_pro: '🏆 Mendapat surat rekomendasi Staf Tetap (正社員) dari Senpai Sato',
  mentor_tanaka_expo: '🖼️ Membuka pameran portofolio mini di Kafe Kissa Ibu Tanaka',
  ibu_deep_promise: '💌 Menerima paket rindu & surat doa (手紙) dari Ibu di Indonesia',
  sent_first_shiokuri: '💸 Mengirim hasil kerja keras pertama (仕送り) ke kampung halaman',
  script_trilogy_done: '🎓 Menaklukkan seluruh 3 tahap aksara: Hiragana, Katakana & Kanji Dasar!',
};

export interface LifeGoalDef {
  id: 'keluarga' | 'bahasa' | 'mandiri';
  icon: string;
  title: string;
  jpStamp: string;
  shortDesc: string;
  targetText: string;
  perkText: string;
}

export const LIFE_GOAL_DEFS: LifeGoalDef[] = [
  {
    id: 'keluarga',
    icon: '💌',
    title: 'Banggakan Keluarga',
    jpStamp: '家族のために',
    shortDesc: 'Fokus menjaga ikatan hangat dengan Ibu di Indonesia & rutin mengirim hasil kerja keras (仕送り).',
    targetText: 'Kirim 仕送り ≥ ¥6.000 & Bond Ibu ≥ 80',
    perkText: '+4 Mental ekstra tiap telepon / kirim uang ke Ibu',
  },
  {
    id: 'bahasa',
    icon: '🗣️',
    title: 'Warga Fasih Sakura',
    jpStamp: '日本語マスター',
    shortDesc: 'Menaklukkan hambatan bahasa Jepang dari nol & menjadi bagian hangat warga Lingkungan Sakura.',
    targetText: 'Kuasai ≥ 35 Kosakata (atau Lulus 3 Aksara), Domisili Aktif & Akrab Warga (≥ 45)',
    perkText: '+3 XP Bahasa ekstra tiap belajar & event cerita',
  },
  {
    id: 'mandiri',
    icon: '🏠',
    title: 'Hunian & Karier Mandiri',
    jpStamp: '自立と成功',
    shortDesc: 'Membangun karier solid di Tokyo, menyulap Kamar 1K jadi super nyaman, & mengamankan tabungan kuat.',
    targetText: '≥ 4 Furnitur/Elektronik Kamar, Rank 3 Karier & Saldo ≥ ¥18.000',
    perkText: '+¥250 bonus ekstra tiap selesai shift / proyek',
  },
];

export interface MilestoneDef {
  id: string;
  icon: string;
  title: string;
  jpTitle: string;
  desc: string;
}

export const MILESTONE_DEFS: MilestoneDef[] = [
  {
    id: 'first_rent',
    icon: '🏠',
    title: 'Lolos Sewa Pertama',
    jpTitle: '家賃突破',
    desc: 'Membayar tagihan sewa minggu pertama tepat waktu (Hari ≥ 8).',
  },
  {
    id: 'cityhall_citizen',
    icon: '🏛️',
    title: 'Resmi Warga Sakura',
    jpTitle: 'さくら区民',
    desc: 'Mendaftar Domisili (住民票) & Kartu Asuransi (保険証) di Balai Kota.',
  },
  {
    id: 'vocab_scholar',
    icon: '📖',
    title: 'Penakluk 25 Kosakata',
    jpTitle: '語彙25達成',
    desc: 'Menguasai minimal 25 dari 90 kosakata Jepang nyata.',
  },
  {
    id: 'script_master',
    icon: '🎓',
    title: 'Penakluk 3 Aksara Jepang',
    jpTitle: '三文字制覇',
    desc: 'Menyelesaikan seluruh kurikulum Hiragana, Katakana, & Kanji Dasar.',
  },
  {
    id: 'home_chef',
    icon: '🍳',
    title: 'Koki Anak Rantau',
    jpTitle: '自炊デビュー',
    desc: 'Memasak resep mandiri (自炊) di Dapur Mini Kamar 1K.',
  },
  {
    id: 'cozy_home',
    icon: '🛋️',
    title: 'Kamar 1K Rasa Rumah',
    jpTitle: 'マイホーム感',
    desc: 'Memiliki minimal 3 furnitur/elektronik di Kamar 1K.',
  },
  {
    id: 'fashion_rider',
    icon: '🚲',
    title: 'Gaya Anak Tokyo',
    jpTitle: '東京スタイル',
    desc: 'Membeli outfit baru di Butik Pakaian atau Sepeda Mamachari.',
  },
  {
    id: 'sakura_friend',
    icon: '🤝',
    title: 'Sahabat Lingkungan Sakura',
    jpTitle: '地域の友達',
    desc: 'Akrab (≥ 45) dengan Kenji, Obaachan Hana, Mas Dimas, atau Rina.',
  },
  {
    id: 'best_friend',
    icon: '🌟',
    title: 'Sahabat Sejati (Lv.3)',
    jpTitle: '親友の絆',
    desc: 'Menyelesaikan minimal 1 Cerita Relasi puncak (Lv.3) bersama NPC utama.',
  },
  {
    id: 'cat_whisperer',
    icon: '🐾',
    title: 'Sahabat 4 Kucing Sakura',
    jpTitle: 'ねこアルバム',
    desc: 'Menemui & mengelus ke-4 kucing Lingkungan Sakura (Mikan, Kuro, Mochi, Sora).',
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
        deltas: { yen: -cost, kesehatan: 45, mental: 8, bahasaXp: 14 },
      },
    ],
  };
}
