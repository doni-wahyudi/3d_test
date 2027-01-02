import type { ScriptStage } from '../../types/game';

export interface ScriptCharCard {
  char: string;
  romaji: string;
  mnemonic: string;
  exampleJp: string;
  exampleMeaning: string;
}

export interface ScriptQuizQuestion {
  promptChar: string;
  promptHint: string;
  correctAnswer: string;
  choices: string[];
}

export interface ScriptLessonDef {
  id: string;
  stage: ScriptStage;
  order: number;
  title: string;
  subtitle: string;
  rewardXp: number;
  unlockVocabIds: string[];
  cards: ScriptCharCard[];
  quiz: ScriptQuizQuestion[];
}

export interface ScriptStageMeta {
  stage: ScriptStage;
  order: number;
  icon: string;
  title: string;
  jpLabel: string;
  shortDesc: string;
  unlockRule: string;
}

export const SCRIPT_STAGE_META: ScriptStageMeta[] = [
  {
    stage: 'hiragana',
    order: 1,
    icon: 'あ',
    title: 'Tahap 1: Hiragana',
    jpLabel: 'ひらがな',
    shortDesc: 'Huruf dasar paling penting untuk sapaan, tata bahasa, dan kata sehari-hari.',
    unlockRule: 'Terbuka sejak Hari 1 — selesaikan 3 pelajaran untuk membuka Katakana!',
  },
  {
    stage: 'katakana',
    order: 2,
    icon: 'ア',
    title: 'Tahap 2: Katakana',
    jpLabel: 'カタカナ',
    shortDesc: 'Huruf bersudut tegas untuk kata serapan asing di Konbini, Kafe, & papan toko.',
    unlockRule: 'Terbuka setelah Tahap 1 (Hiragana) lulus!',
  },
  {
    stage: 'kanji',
    order: 3,
    icon: '漢',
    title: 'Tahap 3: Kanji Dasar',
    jpLabel: '漢字',
    shortDesc: 'Aksara bermakna untuk papan stasiun, tagihan sewa, diskon, dan dunia kerja.',
    unlockRule: 'Terbuka setelah Tahap 2 (Katakana) lulus!',
  },
];

export const SCRIPT_LESSONS: ScriptLessonDef[] = [
  // ================= TAHAP 1: HIRAGANA =================
  {
    id: 'hira_1',
    stage: 'hiragana',
    order: 1,
    title: 'Hiragana 1: Vokal & Sapaan Pagi',
    subtitle: 'あ・い・う・え・お + おはよう (Selamat pagi)',
    rewardXp: 16,
    unlockVocabIds: ['ohayou', 'onigiri'],
    cards: [
      { char: 'あ', romaji: 'a', mnemonic: 'Bentuknya mirip huruf "a" yang dilingkari antena.', exampleJp: 'ありがとう', exampleMeaning: 'Terima kasih' },
      { char: 'い', romaji: 'i', mnemonic: 'Dua garis melengkung seperti dua huruf "i" berdampingan.', exampleJp: 'いらっしゃいませ', exampleMeaning: 'Selamat datang' },
      { char: 'う', romaji: 'u', mnemonic: 'Seperti telinga yang mendengar suara "u~".', exampleJp: 'おはよう', exampleMeaning: 'Selamat pagi' },
      { char: 'え', romaji: 'e', mnemonic: 'Seperti orang berlari eksotis sambil teriak "e!".', exampleJp: 'ええと', exampleMeaning: 'Umm / sebentar' },
      { char: 'お', romaji: 'o', mnemonic: 'Ada lingkaran "o" kecil di bagian bawahnya.', exampleJp: 'おにぎり', exampleMeaning: 'Nasi kepal' },
    ],
    quiz: [
      { promptChar: 'あ', promptHint: 'Vokal pertama dalam urutan a-i-u-e-o', correctAnswer: 'a', choices: ['a', 'o', 'e', 'i'] },
      { promptChar: 'お', promptHint: 'Dipakai di awal kata おにぎり (nasi kepal)', correctAnswer: 'o', choices: ['u', 'o', 'a', 'e'] },
      { promptChar: 'おはよう', promptHint: 'Sapaan hangat saat bertemu tetangga di pagi hari', correctAnswer: 'Ohayou (Selamat pagi)', choices: ['Ohayou (Selamat pagi)', 'Oishii (Enak)', 'Onigiri (Nasi kepal)', 'Tadaima (Aku pulang)'] },
    ],
  },
  {
    id: 'hira_2',
    stage: 'hiragana',
    order: 2,
    title: 'Hiragana 2: Baris S & T untuk Sopan Santun',
    subtitle: 'す・み・ま・せ・ん & こんにちは / ただいま',
    rewardXp: 16,
    unlockVocabIds: ['konnichiwa', 'tadaima'],
    cards: [
      { char: 'す', romaji: 'su', mnemonic: 'Lingkaran spiral seperti sedotan menyeruput "su~p".', exampleJp: 'すみません', exampleMeaning: 'Permisi / Maaf' },
      { char: 'こ', romaji: 'ko', mnemonic: 'Dua garis horizontal seperti dua "ko"in ditumpuk.', exampleJp: 'こんにちは', exampleMeaning: 'Halo / Selamat siang' },
      { char: 'た', romaji: 'ta', mnemonic: 'Sisi kiri mirip huruf "t", kanan mirip "a" → ta!', exampleJp: 'ただいま', exampleMeaning: 'Aku pulang!' },
      { char: 'ち', romaji: 'chi', mnemonic: 'Mirip angka "5" yang tersenyum bilang "chi~se!".', exampleJp: 'こんにちは', exampleMeaning: 'Halo / Selamat siang' },
      { char: 'つ', romaji: 'tsu', mnemonic: 'Gelombang ombak "tsu"nami yang melengkung besar.', exampleJp: 'つめた〜い', exampleMeaning: 'Dingin (minuman)' },
    ],
    quiz: [
      { promptChar: 'す', promptHint: 'Huruf pertama dari すみません (Permisi)', correctAnswer: 'su', choices: ['su', 'ko', 'ta', 'chi'] },
      { promptChar: 'た', promptHint: 'Huruf pertama dari ただいま (Aku pulang)', correctAnswer: 'ta', choices: ['tsu', 'ta', 'ko', 'su'] },
      { promptChar: 'こんにちは', promptHint: 'Sapaan ramah untuk menyapa warga saat siang hari', correctAnswer: 'Konnichiwa (Halo / Selamat siang)', choices: ['Konnichiwa (Halo / Selamat siang)', 'Sumimasen (Permisi)', 'Tadaima (Aku pulang)', 'Arigatou (Terima kasih)'] },
    ],
  },
  {
    id: 'hira_3',
    stage: 'hiragana',
    order: 3,
    title: 'Hiragana 3: Pesan Makanan & Ungkapan Hangat',
    subtitle: 'おねがいします · いらっしゃいませ · おいしい',
    rewardXp: 20,
    unlockVocabIds: ['onegaishimasu', 'irasshaimase', 'itadakimasu', 'oishii'],
    cards: [
      { char: 'ね', romaji: 'ne', mnemonic: 'Ada simpul kecil di kanan seperti ekor kucing "ne"ko.', exampleJp: 'おねがいします', exampleMeaning: 'Tolong / Mohon bantuannya' },
      { char: 'し', romaji: 'shi', mnemonic: 'Kail pancing panjang untuk memancing "shi"shamo.', exampleJp: 'おいしい', exampleMeaning: 'Enak sekali!' },
      { char: 'ま', romaji: 'ma', mnemonic: 'Dua palang tiang kapal "ma"st dengan simpul bawah.', exampleJp: 'いただきます', exampleMeaning: 'Selamat makan' },
      { char: 'ら', romaji: 'ra', mnemonic: 'Seperti kelinci "ra"bbit yang duduk manis.', exampleJp: 'いらっしゃいませ', exampleMeaning: 'Selamat datang!' },
      { char: 'ん', romaji: 'n', mnemonic: 'Persis seperti huruf miring "n" dalam alfabet!', exampleJp: 'すみません', exampleMeaning: 'Permisi / Maaf' },
    ],
    quiz: [
      { promptChar: 'ん', promptHint: 'Bunyi konsonan penutup yang bentuknya mirip huruf Latinnya', correctAnswer: 'n', choices: ['n', 'shi', 'ma', 'ra'] },
      { promptChar: 'おねがいします', promptHint: 'Diucapkan saat memesan di kedai atau meminta tolong', correctAnswer: 'Onegaishimasu (Tolong / Pesan ini)', choices: ['Onegaishimasu (Tolong / Pesan ini)', 'Irasshaimase (Selamat datang)', 'Itadakimasu (Selamat makan)', 'Oishii (Enak sekali)'] },
      { promptChar: 'いただきます', promptHint: 'Ucapan penuh syukur tepat sebelum mulai makan', correctAnswer: 'Itadakimasu (Selamat makan)', choices: ['Itadakimasu (Selamat makan)', 'Konnichiwa (Halo)', 'Ohayou (Selamat pagi)', 'Onegaishimasu (Tolong)'] },
    ],
  },

  // ================= TAHAP 2: KATAKANA =================
  {
    id: 'kata_1',
    stage: 'katakana',
    order: 1,
    title: 'Katakana 1: Papan Konbini & Kopi',
    subtitle: 'コ・ン・ビ・ニ · コ・ー・ヒ・ー',
    rewardXp: 18,
    unlockVocabIds: ['konbini', 'koohii'],
    cards: [
      { char: 'コ', romaji: 'ko', mnemonic: 'Sudut kotak kanan seperti "ko"rner / sudut meja.', exampleJp: 'コンビニ', exampleMeaning: 'Minimarket 24 jam' },
      { char: 'ン', romaji: 'n', mnemonic: 'Satu titik + goresan naik dari bawah (senyum menghadap atas).', exampleJp: 'コンビニ', exampleMeaning: 'Minimarket 24 jam' },
      { char: 'ヒ', romaji: 'hi', mnemonic: 'Seperti cangkir "hi"tam dengan pegangan samping.', exampleJp: 'コーヒー', exampleMeaning: 'Kopi' },
      { char: 'ー', romaji: '(panjang)', mnemonic: 'Garis pemanjang bunyi vokal di Katakana (Ko-o-hi-i).', exampleJp: 'コーヒー', exampleMeaning: 'Kopi' },
      { char: 'カ', romaji: 'ka', mnemonic: 'Versi tajam/bersudut dari Hiragana か (ka)!', exampleJp: 'ポイントカード', exampleMeaning: 'Kartu poin' },
    ],
    quiz: [
      { promptChar: 'コ', promptHint: 'Huruf pertama pada papan minimarket コンビニ', correctAnswer: 'ko', choices: ['ko', 'ka', 'hi', 'n'] },
      { promptChar: 'コンビニ', promptHint: 'Tempat belanja 24 jam favorit warga Jepang', correctAnswer: 'Konbini (Minimarket)', choices: ['Konbini (Minimarket)', 'Koohii (Kopi)', 'Raamen (Mi kuah)', 'Reji (Kasir)'] },
      { promptChar: 'コーヒー', promptHint: 'Minuman hangat/dingin beraroma di kafe & vending machine', correctAnswer: 'Koohii (Kopi)', choices: ['Koohii (Kopi)', 'Saizu (Ukuran)', 'Konbini (Minimarket)', 'Shinpuru (Minimalis)'] },
    ],
  },
  {
    id: 'kata_2',
    stage: 'katakana',
    order: 2,
    title: 'Katakana 2: Kedai Ramen, Kasir & Belanja',
    subtitle: 'ラ・ー・メ・ン · レ・ジ · サ・イ・ズ',
    rewardXp: 18,
    unlockVocabIds: ['raamen', 'reji', 'saizu'],
    cards: [
      { char: 'ラ', romaji: 'ra', mnemonic: 'Mangkuk sup "ra"men yang mengepul di atasnya.', exampleJp: 'ラーメン', exampleMeaning: 'Mi kuah ramen' },
      { char: 'メ', romaji: 'me', mnemonic: 'Tanda silang "X" di atas daftar "me"nu.', exampleJp: 'ラーメン', exampleMeaning: 'Mi kuah ramen' },
      { char: 'レ', romaji: 're', mnemonic: 'Tanda centang tajam seperti huruf "L/Re" di struk kasir.', exampleJp: 'レジ', exampleMeaning: 'Kasir pembayaran' },
      { char: 'サ', romaji: 'sa', mnemonic: 'Dua tiang + palang seperti gantungan baju "sa"izu.', exampleJp: 'サイズ', exampleMeaning: 'Ukuran (S/M/L)' },
      { char: 'イ', romaji: 'i', mnemonic: 'Seperti tiang lampu berdiri miring.', exampleJp: 'サイズ', exampleMeaning: 'Ukuran' },
    ],
    quiz: [
      { promptChar: 'ラーメン', promptHint: 'Hidangan mi hangat berkuah kaldu di kedai Sakura', correctAnswer: 'Raamen (Mi kuah Jepang)', choices: ['Raamen (Mi kuah Jepang)', 'Reji (Kasir)', 'Koohii (Kopi)', 'Pointo Kaado (Kartu poin)'] },
      { promptChar: 'レジ', promptHint: 'Papan penunjuk meja tempat kamu membayar belanjaan', correctAnswer: 'Reji (Meja kasir)', choices: ['Reji (Meja kasir)', 'Saizu (Ukuran)', 'Konbini (Minimarket)', 'Raamen (Ramen)'] },
      { promptChar: 'サイズ', promptHint: 'Kata yang ditanyakan Rina saat mencoba jaket di Butik', correctAnswer: 'Saizu (Ukuran)', choices: ['Saizu (Ukuran)', 'Reji (Kasir)', 'Shinpuru (Minimalis)', 'Purin (Puding)'] },
    ],
  },
  {
    id: 'kata_3',
    stage: 'katakana',
    order: 3,
    title: 'Katakana 3: Desain, Kartu & Kehidupan Tokyo',
    subtitle: 'シ・ン・プ・ル · カ・ー・ド · ビ・ザ',
    rewardXp: 22,
    unlockVocabIds: ['shinpuru', 'point_card', 'biza'],
    cards: [
      { char: 'シ', romaji: 'shi', mnemonic: 'Dua titik bertumpuk + senyum ke atas ("shi"ne!).', exampleJp: 'シンプル', exampleMeaning: 'Minimalis / Simple' },
      { char: 'プ', romaji: 'pu', mnemonic: 'Lengkung + bulatan kecil (maru) untuk bunyi "p".', exampleJp: 'シンプル', exampleMeaning: 'Minimalis / Simple' },
      { char: 'ド', romaji: 'do', mnemonic: 'Tiang + dua titik (tenten) berbunyi "do".', exampleJp: 'ポイントカード', exampleMeaning: 'Kartu poin' },
      { char: 'ビ', romaji: 'bi', mnemonic: 'Huruf ヒ (hi) ditambah dua titik → "bi"!', exampleJp: 'ビザ更新', exampleMeaning: 'Perpanjangan visa' },
      { char: 'サ/ザ', romaji: 'sa / za', mnemonic: 'Tambahkan dua titik (゛) agar bunyi "s" jadi "z".', exampleJp: 'ビザ更新', exampleMeaning: 'Perpanjangan visa' },
    ],
    quiz: [
      { promptChar: 'シンプル', promptHint: 'Gaya desain bersih & minimalis yang sering diminta klien', correctAnswer: 'Shinpuru (Minimalis / Simple)', choices: ['Shinpuru (Minimalis / Simple)', 'Konbini (Minimarket)', 'Saizu (Ukuran)', 'Koohii (Kopi)'] },
      { promptChar: 'ポイントカード', promptHint: 'Sering ditanyakan kasir konbini saat hendak membayar', correctAnswer: 'Pointo Kaado (Kartu Poin)', choices: ['Pointo Kaado (Kartu Poin)', 'Raamen (Mi Ramen)', 'Reji (Kasir)', 'Tamago Sando (Roti Telur)'] },
      { promptChar: 'ビザ', promptHint: 'Dokumen izin tinggal penting yang dibahas Mas Dimas', correctAnswer: 'Biza (Visa tinggal)', choices: ['Biza (Visa tinggal)', 'Reji (Kasir)', 'Koohii (Kopi)', 'Saizu (Ukuran)'] },
    ],
  },

  // ================= TAHAP 3: KANJI DASAR =================
  {
    id: 'kanji_1',
    stage: 'kanji',
    order: 1,
    title: 'Kanji 1: Papan Kota & Stasiun',
    subtitle: '駅 (Stasiun) · 出口 (Keluar) · 電車 (Kereta)',
    rewardXp: 24,
    unlockVocabIds: ['eki', 'deguchi', 'densha'],
    cards: [
      { char: '駅', romaji: 'eki', mnemonic: 'Ada bagian kuda (馬) di kiri — dulu stasiun tempat pos kuda!', exampleJp: 'さくら駅', exampleMeaning: 'Stasiun Sakura' },
      { char: '出', romaji: 'de / shutsu', mnemonic: 'Dua gunung bertumpuk seperti orang melangkah keluar.', exampleJp: '出口', exampleMeaning: 'Pintu Keluar' },
      { char: '口', romaji: 'guchi / kuchi', mnemonic: 'Bentuk kotak persis seperti mulut atau pintu terbuka!', exampleJp: '出口', exampleMeaning: 'Pintu Keluar' },
      { char: '電', romaji: 'den', mnemonic: 'Hujan (雨) + petir di bawahnya = listrik!', exampleJp: '電車', exampleMeaning: 'Kereta listrik' },
      { char: '車', romaji: 'sha / kuruma', mnemonic: 'Tampak atas kereta roda dengan poros di tengahnya.', exampleJp: '電車', exampleMeaning: 'Kereta listrik' },
    ],
    quiz: [
      { promptChar: '出口', promptHint: 'Papan hijau bercahaya di setiap stasiun & gedung', correctAnswer: 'Deguchi (Pintu Keluar)', choices: ['Deguchi (Pintu Keluar)', 'Yachin (Uang sewa)', 'Densha (Kereta)', 'Waribiki (Diskon)'] },
      { promptChar: '駅', promptHint: 'Tempat naik kereta komuter di ujung kota Sakura', correctAnswer: 'Eki (Stasiun)', choices: ['Eki (Stasiun)', 'Tomodachi (Teman)', 'Yume (Impian)', 'Jisui (Masak sendiri)'] },
      { promptChar: '電車', promptHint: 'Gabungan kanji Listrik (電) + Kendaraan (車)', correctAnswer: 'Densha (Kereta Listrik)', choices: ['Densha (Kereta Listrik)', 'Deguchi (Pintu Keluar)', 'Kuyakusho (Balai Kota)', 'Keigo (Bahasa Sopan)'] },
    ],
  },
  {
    id: 'kanji_2',
    stage: 'kanji',
    order: 2,
    title: 'Kanji 2: Hidup Hemat & Apartemen',
    subtitle: '家賃 (Sewa) · 割引 (Diskon) · 自炊 (Masak Sendiri)',
    rewardXp: 24,
    unlockVocabIds: ['yachin', 'waribiki', 'jisui'],
    cards: [
      { char: '家', romaji: 'ya / ie', mnemonic: 'Ada atap rumah (宀) yang melindungi penghuni di dalamnya.', exampleJp: '家賃', exampleMeaning: 'Uang sewa kamar' },
      { char: '割', romaji: 'wari', mnemonic: 'Pisau (刂) di sisi kanan memotong harga → potongan/diskon!', exampleJp: '割引', exampleMeaning: 'Diskon harga' },
      { char: '自', romaji: 'ji', mnemonic: 'Menunjuk hidung sendiri = diri sendiri.', exampleJp: '自炊', exampleMeaning: 'Masak sendiri di kamar' },
      { char: '卵', romaji: 'tamago', mnemonic: 'Bentuknya mirip dua butir telur berdampingan!', exampleJp: '卵', exampleMeaning: 'Telur ayam' },
      { char: '区', romaji: 'ku', mnemonic: 'Kotak batas wilayah kecamatan di Tokyo.', exampleJp: '区役所', exampleMeaning: 'Balai Kota / Kecamatan' },
    ],
    quiz: [
      { promptChar: '家賃', promptHint: 'Tagihan apartemen yang selalu ditempel di papan dinding', correctAnswer: 'Yachin (Uang sewa kamar)', choices: ['Yachin (Uang sewa kamar)', 'Waribiki (Diskon)', 'Jisui (Masak sendiri)', 'Tamago (Telur)'] },
      { promptChar: '割引', promptHint: 'Stiker kuning favorit perantau di Konbini saat malam hari', correctAnswer: 'Waribiki (Diskon harga)', choices: ['Waribiki (Diskon harga)', 'Yachin (Uang sewa)', 'Deguchi (Pintu keluar)', 'Shikyuu (Mendesak)'] },
      { promptChar: '自炊', promptHint: 'Kebiasaan memasak hemat di dapur kamar 1K', correctAnswer: 'Jisui (Masak sendiri)', choices: ['Jisui (Masak sendiri)', 'Densha (Kereta)', 'Keigo (Bahasa sopan)', 'Yume (Impian)'] },
    ],
  },
  {
    id: 'kanji_3',
    stage: 'kanji',
    order: 3,
    title: 'Kanji 3: Kerja, Persahabatan & Impian',
    subtitle: '敬語 (Bahasa Sopan) · 友達 (Teman) · 夢 (Impian)',
    rewardXp: 30,
    unlockVocabIds: ['keigo', 'tomodachi', 'yume'],
    cards: [
      { char: '敬', romaji: 'kei', mnemonic: 'Sikap hormat saat menyapa atasan atau orang lebih tua.', exampleJp: '敬語', exampleMeaning: 'Bahasa sopan/hormat' },
      { char: '語', romaji: 'go', mnemonic: 'Ada unsur kata (言) di kiri = bahasa!', exampleJp: '日本語 / 敬語', exampleMeaning: 'Bahasa Jepang / Sopan' },
      { char: '友', romaji: 'tomo', mnemonic: 'Dua tangan saling berpegangan = teman sejati.', exampleJp: '友達', exampleMeaning: 'Teman / Sahabat' },
      { char: '確', romaji: 'kaku', mnemonic: 'Batu (石) kokoh = memastikan dengan teliti.', exampleJp: '確認', exampleMeaning: 'Konfirmasi / Cek ulang' },
      { char: '夢', romaji: 'yume', mnemonic: 'Malam (夕) di bawah bunga & mata terpejam = impian!', exampleJp: '夢', exampleMeaning: 'Impian & cita-cita' },
    ],
    quiz: [
      { promptChar: '友達', promptHint: 'Ikatan hangat dengan Kenji, Mas Dimas, dan Rina', correctAnswer: 'Tomodachi (Teman / Sahabat)', choices: ['Tomodachi (Teman / Sahabat)', 'Keigo (Bahasa sopan)', 'Yachin (Sewa kamar)', 'Deguchi (Pintu keluar)'] },
      { promptChar: '敬語', promptHint: 'Gaya bicara halus di kantor yang diajarkan Mas Dimas', correctAnswer: 'Keigo (Bahasa sopan)', choices: ['Keigo (Bahasa sopan)', 'Tameguchi (Bahasa santai)', 'Waribiki (Diskon)', 'Jisui (Masak sendiri)'] },
      { promptChar: '夢', promptHint: 'Alasan utama Raka berani merantau jauh ke Negeri Sakura', correctAnswer: 'Yume (Impian & cita-cita)', choices: ['Yume (Impian & cita-cita)', 'Eki (Stasiun)', 'Densha (Kereta)', 'Tamago (Telur)'] },
    ],
  },
];

export function getLessonsByStage(stage: ScriptStage): ScriptLessonDef[] {
  return SCRIPT_LESSONS.filter((l) => l.stage === stage).sort((a, b) => a.order - b.order);
}
