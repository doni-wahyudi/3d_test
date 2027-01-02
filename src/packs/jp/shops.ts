export interface GadgetItem {
  id: string;
  shop: 'electronics' | 'bikeshop';
  name: string;
  jpName: string;
  icon: string;
  price: number;
  mentalBonus: number;
  perkTag: string;
  desc: string;
}

export interface SupermarketItem {
  id: string;
  name: string;
  jpName: string;
  icon: string;
  price: number;
  kind: 'food_inventory' | 'instant_boost' | 'study_book';
  hungerRestore?: number;
  healthDelta?: number;
  mentalDelta?: number;
  xpDelta?: number;
  desc: string;
}

export interface InstantShopItem {
  id: string;
  name: string;
  jpName: string;
  icon: string;
  price: number;
  hungerDelta?: number;
  energyDelta?: number;
  mentalDelta?: number;
  healthDelta?: number;
  xpDelta?: number;
  bondMentor?: number;
  unlockWords?: number;
  vocabId?: string;
  desc: string;
}

// === TOKO ELEKTRONIK SAKURA (電気屋 · 2 Lantai) ===
export const ELECTRONICS_CATALOG: GadgetItem[] = [
  {
    id: 'rice_cooker',
    shop: 'electronics',
    name: 'Rice Cooker Jepang Mini',
    jpName: '炊飯器 (Suihanki)',
    icon: '🍚',
    price: 2800,
    mentalBonus: 12,
    perkTag: '+12 Kenyang & +5 Sehat tiap masak 自炊',
    desc: 'Penanak nasi otomatis khas anak kos Jepang — tampil di dapur kamar & bikin masakan sendiri jauh lebih mantap!',
  },
  {
    id: 'headphones',
    shop: 'electronics',
    name: 'Headphone Peredam Bising',
    jpName: 'ノイズキャンセリング',
    icon: '🎧',
    price: 2200,
    mentalBonus: 12,
    perkTag: '+5 Mental & +4 XP tiap belajar / freelance',
    desc: 'Meredam suara kereta komuter saat belajar kosakata Jepang atau mengerjakan proyek freelance di kamar.',
  },
  {
    id: 'heater',
    shop: 'electronics',
    name: 'Penghangat Ruangan Mini',
    jpName: 'ミニヒーター',
    icon: '🔥',
    price: 2600,
    mentalBonus: 14,
    perkTag: '+8 Energi & +6 Mental ekstra setiap bangun tidur',
    desc: 'Pemanas ruangan hemat listrik yang tampil di kamar 1K — menjaga tidur tetap pulas meski malam hujan.',
  },
  {
    id: 'camera',
    shop: 'electronics',
    name: 'Kamera Saku Retro Tokyo',
    jpName: 'レトロカメラ',
    icon: '📷',
    price: 3200,
    mentalBonus: 16,
    perkTag: '+6 Mental & +6 XP saat memotret kota/kucing',
    desc: 'Kamera saku untuk mengabadikan jembatan merah, bunga sakura, dan keempat kucing Lingkungan Sakura.',
  },
];

// === TOKO SEPEDA & OLAHRAGA (自転車屋 · 2 Lantai) ===
export const BIKESHOP_CATALOG: GadgetItem[] = [
  {
    id: 'mamachari',
    shop: 'bikeshop',
    name: 'Sepeda Mamachari Sakura',
    jpName: 'ママチャリ自転車',
    icon: '🚲',
    price: 3500,
    mentalBonus: 16,
    perkTag: 'Kecepatan jalan di Kota +45% lebih cepat!',
    desc: 'Sepeda keranjang khas warga Jepang! Keliling 3 blok kota kotak, belanja, dan pulang apartemen jadi super cepat.',
  },
  {
    id: 'umbrella',
    shop: 'bikeshop',
    name: 'Payung Bening Konbini',
    jpName: 'ビニール傘',
    icon: '☂️',
    price: 600,
    mentalBonus: 8,
    perkTag: 'Bebas penalti mood saat hari hujan 🌧️',
    desc: 'Payung transparan ikonik Jepang — membuatmu tetap hangat dan nyaman saat Tokyo diguyur hujan.',
  },
  {
    id: 'sneakers',
    shop: 'bikeshop',
    name: 'Sepatu Lari Tokyo Empuk',
    jpName: 'ランニングシューズ',
    icon: '👟',
    price: 1800,
    mentalBonus: 10,
    perkTag: 'Kecepatan jalan +20% & +6 Energi ekstra',
    desc: 'Sepatu ringan anti-pegel untuk jalan kaki melintasi boulevard dan bekerja shift panjang.',
  },
  {
    id: 'backpack',
    shop: 'bikeshop',
    name: 'Tas Ransel Harian Kanvas',
    jpName: 'キャンバスリュック',
    icon: '🎒',
    price: 1500,
    mentalBonus: 12,
    perkTag: '+12 Mental & gaya rapi ke kantor/kafe',
    desc: 'Tas punggung tahan air yang muat laptop, kamus Jepang, dan belanjaan supermarket sekaligus.',
  },
];

// === SUPERMARKET & TOKO 100 YEN (スーパー・百均 · 2 Lantai) ===
export const SUPERMARKET_CATALOG: SupermarketItem[] = [
  {
    id: 'apple',
    name: 'Apel Aomori Segar',
    jpName: '青森りんご',
    icon: '🍎',
    price: 260,
    kind: 'food_inventory',
    hungerRestore: 25,
    healthDelta: 10,
    desc: 'Buah apel renyah manis dari Aomori. Masuk ke kulkas kamar 1K untuk camilan sehat!',
  },
  {
    id: 'curry_pack',
    name: 'Paket Kari Jepang Instan',
    jpName: 'レトルトカレー',
    icon: '🍛',
    price: 380,
    kind: 'food_inventory',
    hungerRestore: 56,
    healthDelta: 8,
    desc: 'Kari Jepang kental hangat favorit perantau. Masuk ke inventori dapur untuk dimakan kapan saja!',
  },
  {
    id: 'salmon',
    name: 'Ikan Salmon Panggang',
    jpName: '焼き鮭パック',
    icon: '🐟',
    price: 450,
    kind: 'food_inventory',
    hungerRestore: 50,
    healthDelta: 14,
    desc: 'Lauk bergizi tinggi dari rak segar supermarket — bikin kesehatan cepat pulih.',
  },
  {
    id: 'mochi_box',
    name: 'Mochi Matcha Isi 4',
    jpName: '抹茶もち',
    icon: '🍡',
    price: 320,
    kind: 'food_inventory',
    hungerRestore: 28,
    healthDelta: 4,
    desc: 'Kue mochi kenyal isi krim teh hijau — manis lembut pengusir rindu rumah.',
  },
  {
    id: 'hyakkin_set',
    name: 'Paket Kebutuhan 100 Yen',
    jpName: '百均日用品セット',
    icon: '🧼',
    price: 300,
    kind: 'instant_boost',
    mentalDelta: 12,
    healthDelta: 10,
    desc: 'Sabun, handuk kecil, & kotak penyimpanan hemat dari pojok 100 Yen (百均)! Langsung bikin segar.',
  },
  {
    id: 'kanji_book',
    name: 'Buku Latihan Kanji 100 Yen',
    jpName: '漢字ドリル',
    icon: '📓',
    price: 550,
    kind: 'study_book',
    xpDelta: 18,
    mentalDelta: 6,
    desc: 'Buku latihan menulis Kanji harian murah meriah — langsung +18 XP Bahasa & membuka 2 kosakata baru!',
  },
];

// === TOKO ROTI PAN-YA (パン屋) — 4 Roti Segar ===
export const BAKERY_CATALOG: InstantShopItem[] = [
  {
    id: 'melonpan',
    name: 'Melonpan Hangat Renyah',
    jpName: 'メロンパン',
    icon: '🍈',
    price: 180,
    hungerDelta: 30,
    mentalDelta: 8,
    desc: 'Roti klasik Jepang berkulit biskuit renyah dan dalaman lembut, baru keluar oven.',
  },
  {
    id: 'karepan',
    name: 'Karepan (Roti Kari Goreng)',
    jpName: 'カレーパン',
    icon: '🍛',
    price: 240,
    hungerDelta: 42,
    mentalDelta: 10,
    energyDelta: 6,
    desc: 'Roti goreng tepung panir berisi kari sapi gurih yang hangat & mengenyangkan!',
  },
  {
    id: 'anpan',
    name: 'Anpan Kacang Merah Manis',
    jpName: 'あんぱん',
    icon: '🫘',
    price: 190,
    hungerDelta: 28,
    mentalDelta: 12,
    desc: 'Roti empuk tabur wijen berisi pasta kacang merah hangat kesukaan warga Sakura.',
  },
  {
    id: 'croissant',
    name: 'Croissant Mentega & Susu',
    jpName: 'バタークロワッサン',
    icon: '🥐',
    price: 260,
    hungerDelta: 35,
    energyDelta: 10,
    mentalDelta: 10,
    desc: 'Croissant berlapis mentega Hokkaido yang harum — cocok untuk sarapan pagi.',
  },
];

// === KEDAI RAMEN SAKURA (ラーメン) — 4 Menu Hangat ===
export const RAMEN_MENU_CATALOG: InstantShopItem[] = [
  {
    id: 'shoyu_ramen',
    name: 'Shoyu Ramen Klasik',
    jpName: '醤油ラーメン',
    icon: '🍜',
    price: 480,
    hungerDelta: 65,
    mentalDelta: 12,
    energyDelta: 6,
    desc: 'Kuah kecap asin bening gurih dengan chashu, telur rebus, dan irisan daun bawang.',
  },
  {
    id: 'miso_ramen',
    name: 'Miso Ramen Sapporo',
    jpName: '味噌ラーメン',
    icon: '🍲',
    price: 560,
    hungerDelta: 75,
    mentalDelta: 15,
    energyDelta: 10,
    desc: 'Kuah miso kental kaya rasa dengan jagung manis dan mentega — menghangatkan seluruh tubuh!',
  },
  {
    id: 'tantanmen',
    name: 'Tantanmen Wijen Pedas',
    jpName: '担々麺',
    icon: '🌶️',
    price: 620,
    hungerDelta: 78,
    mentalDelta: 18,
    healthDelta: 8,
    desc: 'Ramen pedas gurih dengan pasta wijen panggang — obat kangen makanan pedas Indonesia!',
  },
  {
    id: 'gyoza',
    name: 'Gyoza Panggang (6 Pcs)',
    jpName: '焼き餃子',
    icon: '🥟',
    price: 340,
    hungerDelta: 40,
    mentalDelta: 10,
    energyDelta: 6,
    desc: 'Pangsit panggang renyah di bawah dan lembut di atas, disajikan dengan saus cuka kedelai.',
  },
];

// === TOKO BUKU AOYAMA (本屋) — 4 Buku & Alat Tulis ===
export const BOOKSTORE_CATALOG: InstantShopItem[] = [
  {
    id: 'pocket_dict',
    name: 'Kamus Saku Bahasa Jepang',
    jpName: 'ポケット辞書',
    icon: '📘',
    price: 650,
    xpDelta: 20,
    mentalDelta: 6,
    unlockWords: 2,
    desc: 'Kamus bergambar praktis untuk pemula — langsung +20 XP Bahasa & membuka 2 kosakata baru!',
  },
  {
    id: 'manga_tokyo',
    name: 'Manga Slice-of-Life Tokyo',
    jpName: '日常マンガ',
    icon: '📙',
    price: 480,
    mentalDelta: 16,
    xpDelta: 10,
    unlockWords: 1,
    desc: 'Komik santai ber-furigana tentang kehidupan kota Tokyo — hiburan seru sekaligus belajar membaca.',
  },
  {
    id: 'jisui_book',
    name: 'Buku Resep Masak Hemat 自炊',
    jpName: '自炊レシピ本',
    icon: '📗',
    price: 580,
    xpDelta: 12,
    healthDelta: 10,
    mentalDelta: 8,
    desc: 'Kumpulan resep masakan anak kos Jepang di bawah ¥300 per porsi.',
  },
  {
    id: 'stationery_set',
    name: 'Set Pena Gel & Jurnal Jepang',
    jpName: '文房具セット',
    icon: '🖊️',
    price: 350,
    mentalDelta: 12,
    xpDelta: 8,
    desc: 'Alat tulis Jepang super mulus — bikin mencatat kosakata harian jadi makin semangat.',
  },
];

// === KAFE KISSA TANAKA (喫茶店) — 3 Sajian Kafe ===
export const CAFE_MENU_CATALOG: InstantShopItem[] = [
  {
    id: 'drip_coffee',
    name: 'Kopi Drip Hangat Ibu Tanaka',
    jpName: 'ブレンドコーヒー',
    icon: '☕',
    price: 350,
    mentalDelta: 14,
    energyDelta: 12,
    xpDelta: 8,
    bondMentor: 8,
    desc: 'Kopi saring tangan harum khas kafe retro Jepang (+8 Bond Ibu Tanaka).',
  },
  {
    id: 'matcha_castella',
    name: 'Matcha Latte & Kue Castella',
    jpName: '抹茶ラテ＆カステラ',
    icon: '🍵',
    price: 460,
    hungerDelta: 25,
    mentalDelta: 20,
    energyDelta: 10,
    bondMentor: 8,
    desc: 'Perpaduan latte matcha creamy dengan bolu madu lembut yang menenangkan hati.',
  },
  {
    id: 'kissa_toast',
    name: 'Ogura Toast & Es Kopi',
    jpName: '小倉トースト',
    icon: '🥪',
    price: 520,
    hungerDelta: 42,
    energyDelta: 16,
    mentalDelta: 14,
    bondMentor: 6,
    desc: 'Roti panggang tebal oles mentega & kacang merah manis khas kedai kopi Jepang.',
  },
];

// === MESIN PENJUAL OTOMATIS (自動販売機) — 5 Minuman ===
export const VENDING_CATALOG: InstantShopItem[] = [
  {
    id: 'ocha',
    name: '[Merah · Hangat] Teh Hijau Ocha',
    jpName: '温かいお茶',
    icon: '🍵',
    price: 140,
    mentalDelta: 12,
    energyDelta: 10,
    healthDelta: 6,
    xpDelta: 6,
    vocabId: 'ocha',
    desc: 'Teh hijau tawar hangat penenang hati di pinggir jalan.',
  },
  {
    id: 'milk',
    name: '[Biru · Dingin] Susu Sapi Segar',
    jpName: '牛乳',
    icon: '🥛',
    price: 160,
    hungerDelta: 16,
    energyDelta: 12,
    healthDelta: 8,
    xpDelta: 6,
    vocabId: 'gyuunyuu',
    desc: 'Susu sapi dingin menyegarkan untuk isi tenaga cepat.',
  },
  {
    id: 'boss_coffee',
    name: '[Merah · Hangat] Kopi Kaleng Boss',
    jpName: '缶コーヒー',
    icon: '☕',
    price: 150,
    energyDelta: 22,
    mentalDelta: 8,
    xpDelta: 4,
    desc: 'Kopi kaleng hangat favorit pekerja Jepang sebelum berangkat shift!',
  },
  {
    id: 'corn_soup',
    name: '[Merah · Hangat] Sup Jagung Krim',
    jpName: 'コーンポタージュ',
    icon: '🌽',
    price: 160,
    hungerDelta: 24,
    mentalDelta: 12,
    xpDelta: 4,
    desc: 'Sup jagung kental dalam kaleng hangat — rahasia kecil penghangat perut di Jepang.',
  },
  {
    id: 'yuzu_sport',
    name: '[Biru · Dingin] Minuman Isotonik Yuzu',
    jpName: 'ゆずスポーツドリンク',
    icon: '🍋',
    price: 170,
    energyDelta: 16,
    healthDelta: 14,
    mentalDelta: 6,
    xpDelta: 4,
    desc: 'Minuman jeruk yuzu segar pengembali ion tubuh setelah keliling blok kota.',
  },
];
