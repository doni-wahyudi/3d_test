import type { StoryEvent } from '../../types/game';

/**
 * Event cerita harian yang terjadwal serta momen eksplorasi Taman & Klinik.
 * Dirancang agar atmosfer merantau terasa emosional, nyata, dan bertahap.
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
          'Kenji tersenyum lebar mendengar "Arigatou gozaimasu!" darimu. Ia bilang kapan-kapan kalau bertemu di taman, ia mau mentraktirmu teh hangat.',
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
    id: 'ev_day8_shiokuri',
    dayTrigger: 8,
    pathFilter: 'all',
    location: 'morning',
    icon: '💌',
    speaker: 'Pencapaian Minggu Pertama',
    title: 'Hari 8 — Sewa Pertama Lunas & Kirim Kabar ke Ibu',
    narrative:
      'Kamu berhasil melewati minggu pertama yang paling berat! Sewa kamar minggu pertama sudah beres, dan kamu mulai hafal ritme jalanan menuju stasiun.',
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
        learnVocabIds: ['shiokuri'],
        deltas: { yen: -3000, remitYen: 3000, mental: 22, bondIbu: 35, bahasaXp: 15 },
      },
      {
        id: 'save_first',
        label: 'Simpan dulu untuk dana darurat, kirim foto kamar saja ke Ibu',
        outcomeTitle: 'Langkah Finansial yang Bijak',
        outcomeText:
          'Ibu sangat mengerti dan justru berpesan agar kamu mengutamakan makan dan sewa kamar dulu di bulan pertama.',
        learnVocabIds: ['shiokuri'],
        deltas: { mental: 10, bondIbu: 15, bahasaXp: 10 },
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
      'Pagi ini Senpai Sato mengirim pesan singkat. Karena kamu makin jarang salah membaca label paket, ia menawarkanmu tanggung jawab shift khusus dengan bonus tambahan.',
    jpQuote: 'いつも「お疲れ様です」！明日、大事な荷物をお願いできる？',
    vocabIds: ['otsukaresama', 'shikyuu'],
    contextClue: 'Senpai tampak mulai menghargai ketekunanmu meski bahasamu belum sempurna.',
    choices: [
      {
        id: 'accept_bonus_shift',
        label: 'Terima tantangan dengan percaya diri (+¥3.500, -15 Energi)',
        outcomeTitle: 'Reputasi Pekerja Meningkat!',
        outcomeText:
          'Senpai menepuk pundakmu saat selesai: "Kamu cepat belajar!" Kepercayaan dirimu di Jepang melonjak drastis.',
        learnVocabIds: ['otsukaresama', 'shikyuu'],
        deltas: { yen: 3500, energi: -15, mental: 14, bahasaXp: 20, bondMentor: 30 },
      },
      {
        id: 'keep_steady',
        label: 'Jaga ritme kerja normal agar kesehatan tetap prima',
        outcomeTitle: 'Tetap Konsisten & Sehat',
        outcomeText:
          'Senpai menghargai kejujuranmu menjaga kondisi fisik. Ia tetap memberimu minuman hangat gratis di ruang istirahat.',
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
      'Poster yang kamu buat untuk Kafe Kissa dipuji banyak pelanggan! Ibu Tanaka memperkenalkanmu ke pemilik toko buku di seberang jalan yang mencari desainer lepas.',
    jpQuote: 'あなたの「シンプル」な作品、みんな大好きですよ！',
    vocabIds: ['shinpuru', 'arigatou'],
    contextClue: 'Ini kesempatan emas membangun jaringan klien lokal di Jepang.',
    choices: [
      {
        id: 'take_express_gig',
        label: 'Ambil proyek mini kilat untuk toko buku (+¥4.000, -15 Energi)',
        outcomeTitle: 'Portofolio Jepang Pertamamu Bersinar!',
        outcomeText:
          'Karya minimalismu langsung dipajang di etalase toko buku. Kamu mulai yakin jalur freelance di Jepang benar-benar bisa diandalkan!',
        learnVocabIds: ['shinpuru', 'arigatou'],
        deltas: { yen: 4000, energi: -15, mental: 16, bahasaXp: 22, bondMentor: 30 },
      },
      {
        id: 'coffee_chat_only',
        label: 'Datang berkenalan santai dulu & tukar kontak (+Mental & Bahasa)',
        outcomeTitle: 'Jaringan Baru Tanpa Stres',
        outcomeText:
          'Obrolan hangat di kafe melatih pendengaran bahasa Jepangmu secara alami tanpa tekanan tenggat waktu.',
        learnVocabIds: ['arigatou'],
        deltas: { mental: 14, bahasaXp: 18, bondMentor: 20 },
      },
    ],
  },
];

export const PARK_ENCOUNTERS: StoryEvent[] = [
  {
    id: 'park_kenji_tea',
    location: 'park',
    icon: '🌳',
    speaker: 'Kenji (Di Bangku Taman)',
    title: 'Sore Santai di Taman Lingkungan',
    narrative:
      'Kamu melihat Kenji sedang duduk santai di bawah pohon taman sambil memegang dua kaleng teh hijau hangat dari mesin penjual otomatis.',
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
    speaker: 'Nenek di Dekat Kuil Kecil',
    title: 'Kucing Jalanan & Nenek Ramah',
    narrative:
      'Seekor kucing oranye duduk manis di tangga kuil kecil. Seorang nenek lokal tersenyum melihatmu ikut mengelus kucing itu.',
    jpQuote: '日本での生活、「大丈夫ですか？」頑張ってね！',
    vocabIds: ['daijoubu', 'ganbatte'],
    contextClue: 'Nenek itu menanyakan kabarmu tinggal di Jepang dengan nada sangat keibuan.',
    choices: [
      {
        id: 'reply_genki',
        label: 'Senyum lebar & jawab "Hai, daijoubu desu! Arigatou!"',
        outcomeTitle: 'Diberi Permen & Doa Hangat',
        outcomeText:
          'Nenek itu tertawa senang dan memberimu permen jeruk yuzu. Momen sederhana ini membuat Jepang terasa sedikit lebih seperti rumah.',
        learnVocabIds: ['daijoubu', 'ganbatte', 'arigatou'],
        deltas: { mental: 18, bahasaXp: 16, bondKenji: 5 },
      },
    ],
  },
];

export const CLINIC_EVENT: StoryEvent = {
  id: 'clinic_visit',
  location: 'clinic',
  icon: '🏥',
  speaker: 'Dokter & Apoteker Klinik',
  title: 'Berobat ke Klinik Lokal (¥1.200)',
  narrative:
    'Tubuhmu terasa tidak fit. Di apotek klinik, petugas menyerahkan kantong obat putih sambil menunjuk tulisan aturan minum.',
  jpQuote: 'これは「食後に飲む薬」です。お大事に！',
  vocabIds: ['kusuri'],
  contextClue: 'Terdapat gambar mangkuk nasi diikuti panah menuju pil obat.',
  choices: [
    {
      id: 'take_medicine',
      label: 'Bayar ¥1.200, minum obat sesudah makan & istirahat (+45 Kesehatan)',
      requiresYen: 1200,
      outcomeTitle: 'Tubuh Kembali Bugar!',
      outcomeText:
        'Untung kamu memahami aturan minum obatnya! Badanmu terasa jauh lebih ringan dan demam mereda.',
      learnVocabIds: ['kusuri'],
      deltas: { yen: -1200, kesehatan: 45, mental: 8, bahasaXp: 15 },
    },
  ],
};
