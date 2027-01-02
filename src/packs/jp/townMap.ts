export type TownLandmarkKind =
  | 'apartment'
  | 'konbini'
  | 'warehouse'
  | 'cafe'
  | 'park'
  | 'clinic'
  | 'station'
  | 'cityhall'
  | 'laundry'
  | 'bookstore'
  | 'postoffice'
  | 'ramen'
  | 'bakery'
  | 'sento'
  | 'office'
  | 'clothing'
  | 'furniture'
  | 'supermarket'
  | 'electronics'
  | 'bikeshop'
  | 'vending'
  | 'signpost'
  | 'cat';

export interface TownLandmark {
  id: string;
  kind: TownLandmarkKind;
  name: string;
  jpSign: string;
  vocabId?: string;
  catId?: 'mikan' | 'kuro' | 'mochi' | 'sora';
  icon: string;
  actionLabel: string;
  gx: number;
  gy: number;
  w: number;
  d: number;
  interactX: number;
  interactY: number;
  blocksMovement: boolean;
}

export type TownDecorKind =
  | 'tree_green'
  | 'tree_sakura'
  | 'hedge'
  | 'flower_bed'
  | 'postbox'
  | 'bus_stop'
  | 'bike_rack'
  | 'bench'
  | 'stone_lantern'
  | 'streetlamp'
  | 'traffic_light'
  | 'fumikiri'
  | 'utility_pole'
  | 'house_cream'
  | 'house_wood'
  | 'office_tower';

export interface TownDecorProp {
  kind: TownDecorKind;
  gx: number;
  gy: number;
  w?: number;
  d?: number;
  blocksMovement?: boolean;
}

export interface TownStaticNpc {
  label?: string;
  gx: number;
  gy: number;
  coatColor: string;
  hairColor: string;
  apronColor?: string;
  capColor?: string;
}

export interface TownWalkerConfig {
  axis: 'x' | 'y';
  fixedPos: number;
  start: number;
  end: number;
  speed: number;
  offset: number;
  coatColor: string;
  hairColor: string;
  bagColor?: string;
}

// 46 x 33 Interconnected Japanese City-Block District (Lingkungan Sakura v0.11)!
// Road Grid forming 3 FULL CLOSED RECTANGULAR CITY BLOCKS ("membentuk kotak"):
// - Northern Railway Track: gy = 0.0..1.7
// - Horizontal Blvd 1 (Jalan Utama Utara): gy = 10.0..12.0 (2 lanes, 5 crosswalks, Red North Bridge at tx=24)
// - Horizontal Blvd 2 (Jalan Lingkar Selatan): gy = 20.0..22.0 (2 lanes, 5 crosswalks, Red South Bridge at tx=24)
// - Vertical Road 1 (Jalan Lingkar Barat): gx = 1.6..3.0 (connects gy=10..22 -> closes West Block!)
// - Vertical Road 2 (Jalan Tengah Barat): gx = 13.0..14.6 (full 4-way intersections at gy=11 & gy=21!)
// - Vertical Road 3 (Jalan Bisnis Timur): gx = 34.4..36.0 (full 4-way intersections at gy=11 & gy=21!)
// - Vertical Road 4 (Jalan Lingkar Timur): gx = 43.2..44.6 (connects gy=10..22 -> closes East Block!)
// - Sparkling Sakura Canal: tx = 24 (crossed by Red North Bridge ty=9..12, Red South Bridge ty=19..22, & South Footbridge ty=28)
export const TOWN_W = 46;
export const TOWN_H = 33;

export const TOWN_LANDMARKS: TownLandmark[] = [
  // === TIER 1: NORTH OF MAIN NORTH BOULEVARD (gy = 2.3..7.5) ===
  {
    id: 'town_apartment',
    kind: 'apartment',
    name: 'Apartemen Sakura-sou (3 Lantai)',
    jpSign: 'さくら荘',
    icon: '🏠',
    actionLabel: 'Masuk Kamar 1K Raka',
    gx: 2.2,
    gy: 4.3,
    w: 3.8,
    d: 2.5,
    interactX: 4.1,
    interactY: 8.2,
    blocksMovement: true,
  },
  {
    id: 'town_vending',
    kind: 'vending',
    name: 'Mesin Penjual Otomatis (Barat)',
    jpSign: '自動販売機',
    vocabId: 'jidouhanbaiki',
    icon: '🥤',
    actionLabel: 'Beli Minuman / Cek Tombol',
    gx: 6.4,
    gy: 6.1,
    w: 0.85,
    d: 0.85,
    interactX: 6.8,
    interactY: 8.0,
    blocksMovement: true,
  },
  {
    id: 'town_station',
    kind: 'station',
    name: 'Stasiun Sakura (Kereta 2 Lantai)',
    jpSign: 'さくら駅',
    vocabId: 'densha',
    icon: '🚉',
    actionLabel: 'Masuk ke Dalam Stasiun',
    gx: 7.8,
    gy: 2.3,
    w: 4.4,
    d: 2.5,
    interactX: 10.0,
    interactY: 6.2,
    blocksMovement: true,
  },
  {
    id: 'town_signpost',
    kind: 'signpost',
    name: 'Papan Petunjuk Persimpangan',
    jpSign: '← 駅 · 商店街 · オフィス →',
    vocabId: 'eki',
    icon: '🪧',
    actionLabel: 'Baca Papan Petunjuk',
    gx: 11.7,
    gy: 7.6,
    w: 0.65,
    d: 0.65,
    interactX: 12.0,
    interactY: 9.0,
    blocksMovement: true,
  },
  {
    id: 'town_konbini',
    kind: 'konbini',
    name: 'Konbini 24H',
    jpSign: 'コンビニ 24H',
    vocabId: 'bento',
    icon: '🏪',
    actionLabel: 'Masuk ke Dalam Konbini',
    gx: 15.2,
    gy: 4.6,
    w: 3.4,
    d: 2.3,
    interactX: 16.9,
    interactY: 8.2,
    blocksMovement: true,
  },
  {
    id: 'town_supermarket',
    kind: 'supermarket',
    name: 'Supermarket & 100 Yen Sakura (2 Lantai)',
    jpSign: 'スーパー・百均',
    vocabId: 'yasai',
    icon: '🛒',
    actionLabel: 'Masuk Supermarket & Pojok 100 Yen',
    gx: 19.8,
    gy: 4.3,
    w: 3.4,
    d: 2.5,
    interactX: 21.5,
    interactY: 8.2,
    blocksMovement: true,
  },
  {
    id: 'town_cityhall',
    kind: 'cityhall',
    name: 'Balai Kota Sakura (4 Lantai)',
    jpSign: 'さくら区役所',
    vocabId: 'kuyakusho',
    icon: '🏛️',
    actionLabel: 'Masuk Balai Kota (Domisili & Asuransi)',
    gx: 26.2,
    gy: 2.6,
    w: 4.8,
    d: 3.0,
    interactX: 28.6,
    interactY: 7.2,
    blocksMovement: true,
  },
  {
    id: 'town_office',
    kind: 'office',
    name: 'Menara Perkantoran Sakura (5 Lantai)',
    jpSign: 'さくらオフィス',
    vocabId: 'otsukaresama',
    icon: '🏢',
    actionLabel: 'Masuk Lobi Menara Perkantoran',
    gx: 37.2,
    gy: 2.6,
    w: 4.8,
    d: 3.2,
    interactX: 39.6,
    interactY: 7.4,
    blocksMovement: true,
  },

  // === TIER 2: INSIDE THE 3 CLOSED RECTANGULAR CITY BLOCKS (gy = 13.8..18.5) ===
  // Block A (West Enclosed Square: gx=3..13, gy=12..20)
  {
    id: 'town_warehouse',
    kind: 'warehouse',
    name: 'Gudang Logistik Sato (Industri)',
    jpSign: '物流倉庫',
    vocabId: 'waremono',
    icon: '📦',
    actionLabel: 'Masuk ke Dalam Gudang',
    gx: 4.0,
    gy: 14.4,
    w: 4.5,
    d: 2.8,
    interactX: 6.2,
    interactY: 12.9,
    blocksMovement: true,
  },
  {
    id: 'town_bikeshop',
    kind: 'bikeshop',
    name: 'Toko Sepeda & Olahraga (2 Lantai)',
    jpSign: '自転車屋',
    vocabId: 'osusume',
    icon: '🚲',
    actionLabel: 'Masuk Toko Sepeda & Perlengkapan Kota',
    gx: 9.7,
    gy: 14.5,
    w: 2.7,
    d: 2.4,
    interactX: 11.0,
    interactY: 12.9,
    blocksMovement: true,
  },
  // Block B-West (Mid-West Square: gx=14.6..23.8, gy=12..20)
  {
    id: 'town_cafe',
    kind: 'cafe',
    name: 'Kafe Kissa Tanaka (2 Lantai)',
    jpSign: '喫茶店',
    vocabId: 'shinpuru',
    icon: '☕',
    actionLabel: 'Masuk ke Dalam Kafe',
    gx: 15.4,
    gy: 14.5,
    w: 2.8,
    d: 2.3,
    interactX: 16.8,
    interactY: 12.9,
    blocksMovement: true,
  },
  {
    id: 'town_clothing',
    kind: 'clothing',
    name: 'Butik Pakaian Sakura (2 Lantai)',
    jpSign: '洋服店',
    vocabId: 'osusume',
    icon: '👕',
    actionLabel: 'Masuk Butik Pakaian & Ganti Outfit',
    gx: 20.1,
    gy: 14.5,
    w: 2.8,
    d: 2.3,
    interactX: 21.5,
    interactY: 12.9,
    blocksMovement: true,
  },
  // Block B-East (Mid-East Square: gx=25.2..34.4, gy=12..20)
  {
    id: 'town_park',
    kind: 'park',
    name: 'Taman & Gerbang Torii Sakura',
    jpSign: 'さくら公園',
    vocabId: 'ocha',
    icon: '🌳',
    actionLabel: 'Santai di Taman & Sapa Kenji',
    gx: 26.8,
    gy: 14.3,
    w: 4.8,
    d: 3.2,
    interactX: 28.6,
    interactY: 12.9,
    blocksMovement: true,
  },
  // Block C (East Enclosed Square: gx=36.0..43.2, gy=12..20)
  {
    id: 'town_furniture',
    kind: 'furniture',
    name: 'Toko Furnitur Sakura (3 Lantai)',
    jpSign: '家具屋',
    vocabId: 'wafuu',
    icon: '🛋️',
    actionLabel: 'Masuk Toko Furnitur & Dekorasi Kamar',
    gx: 37.3,
    gy: 14.3,
    w: 4.4,
    d: 2.8,
    interactX: 39.5,
    interactY: 12.9,
    blocksMovement: true,
  },

  // === TIER 3: SOUTH OF MAIN SOUTH BOULEVARD (gy = 23.8..27.0) ===
  {
    id: 'town_sento',
    kind: 'sento',
    name: 'Pemandian Umum Sento',
    jpSign: '銭湯',
    icon: '♨️',
    actionLabel: 'Masuk Pemandian Air Panas',
    gx: 2.2,
    gy: 24.0,
    w: 3.8,
    d: 2.6,
    interactX: 4.1,
    interactY: 22.8,
    blocksMovement: true,
  },
  {
    id: 'town_laundry',
    kind: 'laundry',
    name: 'Coin Laundry Sakura',
    jpSign: 'コインランドリー',
    vocabId: 'sentaku',
    icon: '🧺',
    actionLabel: 'Masuk Coin Laundry (Cuci & Hana)',
    gx: 8.6,
    gy: 24.4,
    w: 2.8,
    d: 2.2,
    interactX: 10.0,
    interactY: 22.8,
    blocksMovement: true,
  },
  {
    id: 'town_clinic',
    kind: 'clinic',
    name: 'Klinik & Apotek Sakura (2 Lantai)',
    jpSign: 'クリニック',
    vocabId: 'kusuri',
    icon: '🏥',
    actionLabel: 'Masuk ke Dalam Klinik',
    gx: 15.5,
    gy: 24.3,
    w: 2.8,
    d: 2.3,
    interactX: 16.9,
    interactY: 22.8,
    blocksMovement: true,
  },
  {
    id: 'town_bookstore',
    kind: 'bookstore',
    name: 'Toko Buku Aoyama (2 Lantai)',
    jpSign: '本屋',
    vocabId: 'osusume',
    icon: '📚',
    actionLabel: 'Masuk Toko Buku & Alat Tulis',
    gx: 20.1,
    gy: 24.2,
    w: 3.0,
    d: 2.4,
    interactX: 21.6,
    interactY: 22.8,
    blocksMovement: true,
  },
  {
    id: 'town_postoffice',
    kind: 'postoffice',
    name: 'Kantor Pos Sakura (2 Lantai)',
    jpSign: '郵便局',
    icon: '📮',
    actionLabel: 'Masuk Kantor Pos',
    gx: 26.2,
    gy: 24.2,
    w: 3.0,
    d: 2.4,
    interactX: 27.7,
    interactY: 22.8,
    blocksMovement: true,
  },
  {
    id: 'town_electronics',
    kind: 'electronics',
    name: 'Toko Elektronik Sakura (2 Lantai)',
    jpSign: '電気屋',
    vocabId: 'osusume',
    icon: '📱',
    actionLabel: 'Masuk Toko Elektronik & Gadget Kamar',
    gx: 30.5,
    gy: 24.2,
    w: 3.2,
    d: 2.4,
    interactX: 32.1,
    interactY: 22.8,
    blocksMovement: true,
  },
  {
    id: 'town_ramen',
    kind: 'ramen',
    name: 'Kedai Ramen Sakura',
    jpSign: 'ラーメン',
    icon: '🍜',
    actionLabel: 'Masuk Kedai Ramen & Baito',
    gx: 36.8,
    gy: 24.4,
    w: 2.6,
    d: 2.2,
    interactX: 38.1,
    interactY: 22.8,
    blocksMovement: true,
  },
  {
    id: 'town_bakery',
    kind: 'bakery',
    name: 'Toko Roti Pan-ya',
    jpSign: 'パン屋',
    icon: '🍞',
    actionLabel: 'Masuk Toko Roti Segar',
    gx: 41.3,
    gy: 24.4,
    w: 2.5,
    d: 2.2,
    interactX: 42.5,
    interactY: 22.8,
    blocksMovement: true,
  },
  {
    id: 'town_vending_east',
    kind: 'vending',
    name: 'Mesin Penjual Otomatis (Selatan)',
    jpSign: '自動販売機',
    vocabId: 'jidouhanbaiki',
    icon: '🥤',
    actionLabel: 'Beli Minuman Hangat/Dingin',
    gx: 25.1,
    gy: 24.6,
    w: 0.85,
    d: 0.85,
    interactX: 25.4,
    interactY: 22.9,
    blocksMovement: true,
  },

  // === 4 SAKURA NEIGHBORHOOD CATS (ねこアルバム) ===
  {
    id: 'town_cat',
    kind: 'cat',
    catId: 'mikan',
    name: 'Mikan (Kucing Oren)',
    jpSign: 'みかん',
    icon: '🐈',
    actionLabel: 'Elus Mikan si Kucing Oren',
    gx: 25.8,
    gy: 7.8,
    w: 0.7,
    d: 0.7,
    interactX: 26.0,
    interactY: 8.9,
    blocksMovement: false,
  },
  {
    id: 'town_cat_mochi',
    kind: 'cat',
    catId: 'mochi',
    name: 'Mochi (Kucing Putih)',
    jpSign: 'もち',
    icon: '🐱',
    actionLabel: 'Elus Mochi di Depan Toko Buku',
    gx: 19.0,
    gy: 24.5,
    w: 0.7,
    d: 0.7,
    interactX: 19.2,
    interactY: 22.9,
    blocksMovement: false,
  },
  {
    id: 'town_cat_sora',
    kind: 'cat',
    catId: 'sora',
    name: 'Sora (Kucing Stasiun)',
    jpSign: 'そら',
    icon: '🐈‍⬛',
    actionLabel: 'Elus Sora di Plaza Stasiun',
    gx: 8.2,
    gy: 6.2,
    w: 0.7,
    d: 0.7,
    interactX: 8.4,
    interactY: 7.4,
    blocksMovement: false,
  },
  {
    id: 'town_cat_south',
    kind: 'cat',
    catId: 'kuro',
    name: 'Kuro (Kucing Sento)',
    jpSign: 'くろ',
    icon: '🐈‍⬛',
    actionLabel: 'Elus Kuro di Dekat Sento',
    gx: 6.6,
    gy: 24.5,
    w: 0.7,
    d: 0.7,
    interactX: 6.8,
    interactY: 22.9,
    blocksMovement: false,
  },
];

export const TOWN_DECORS: TownDecorProp[] = [
  // Railway crossing gates & overhead utility poles along northern track
  { kind: 'fumikiri', gx: 6.8, gy: 1.7, blocksMovement: true },
  { kind: 'fumikiri', gx: 12.8, gy: 1.7, blocksMovement: true },
  { kind: 'utility_pole', gx: 3.4, gy: 1.5, blocksMovement: false },
  { kind: 'utility_pole', gx: 16.4, gy: 1.5, blocksMovement: false },
  { kind: 'utility_pole', gx: 27.6, gy: 1.5, blocksMovement: false },
  { kind: 'utility_pole', gx: 39.2, gy: 1.5, blocksMovement: false },

  // Traffic Lights at ALL 4 major 4-way intersections (North & South Boulevards!)
  { kind: 'traffic_light', gx: 14.8, gy: 9.2, blocksMovement: false },
  { kind: 'traffic_light', gx: 36.2, gy: 9.2, blocksMovement: false },
  { kind: 'traffic_light', gx: 14.8, gy: 19.2, blocksMovement: false },
  { kind: 'traffic_light', gx: 36.2, gy: 19.2, blocksMovement: false },

  // Towering 6-Story Ambient Corporate Office Tower in Southeast District!
  { kind: 'office_tower', gx: 38.2, gy: 28.4, w: 4.4, d: 3.0, blocksMovement: true },

  // Spacious 2-Story Suburban Houses (Rumah Warga / Machiya) along far-south residential row
  { kind: 'house_cream', gx: 4.2, gy: 28.8, w: 3.0, d: 2.2, blocksMovement: true },
  { kind: 'house_wood', gx: 16.8, gy: 28.8, w: 2.8, d: 2.2, blocksMovement: true },
  { kind: 'house_cream', gx: 28.8, gy: 28.8, w: 2.8, d: 2.2, blocksMovement: true },

  // Lush Sakura & Green Street Trees across plazas, city blocks & southern green belt
  { kind: 'tree_sakura', gx: 0.7, gy: 3.0, blocksMovement: true },
  { kind: 'tree_green', gx: 0.7, gy: 7.0, blocksMovement: true },
  { kind: 'tree_sakura', gx: 20.1, gy: 2.3, blocksMovement: true },
  { kind: 'tree_sakura', gx: 22.7, gy: 2.4, blocksMovement: true },
  { kind: 'tree_green', gx: 32.4, gy: 3.2, blocksMovement: true },
  { kind: 'tree_sakura', gx: 43.2, gy: 3.4, blocksMovement: true },
  { kind: 'tree_green', gx: 43.2, gy: 6.8, blocksMovement: true },
  { kind: 'tree_sakura', gx: 3.6, gy: 17.8, blocksMovement: true },
  { kind: 'tree_green', gx: 11.4, gy: 17.9, blocksMovement: true },
  { kind: 'tree_sakura', gx: 18.8, gy: 15.6, blocksMovement: true },
  { kind: 'tree_sakura', gx: 25.6, gy: 15.6, blocksMovement: true },
  { kind: 'tree_sakura', gx: 32.4, gy: 14.6, blocksMovement: true },
  { kind: 'tree_green', gx: 32.4, gy: 17.6, blocksMovement: true },
  { kind: 'tree_sakura', gx: 0.7, gy: 24.4, blocksMovement: true },
  { kind: 'tree_green', gx: 10.2, gy: 29.4, blocksMovement: true },
  { kind: 'tree_sakura', gx: 21.6, gy: 29.4, blocksMovement: true },
  { kind: 'tree_green', gx: 39.8, gy: 25.0, blocksMovement: true },

  // Manicured hedges & colorful flower beds
  { kind: 'hedge', gx: 2.0, gy: 7.4, w: 1.4, d: 0.45, blocksMovement: true },
  { kind: 'flower_bed', gx: 5.2, gy: 7.4, w: 1.0, d: 0.42, blocksMovement: false },
  { kind: 'flower_bed', gx: 19.0, gy: 7.4, w: 1.0, d: 0.42, blocksMovement: false },
  { kind: 'flower_bed', gx: 26.4, gy: 6.3, w: 1.3, d: 0.42, blocksMovement: false },
  { kind: 'flower_bed', gx: 29.4, gy: 6.3, w: 1.3, d: 0.42, blocksMovement: false },
  { kind: 'flower_bed', gx: 37.2, gy: 6.4, w: 1.4, d: 0.42, blocksMovement: false },
  { kind: 'flower_bed', gx: 40.6, gy: 6.4, w: 1.4, d: 0.42, blocksMovement: false },
  { kind: 'flower_bed', gx: 15.5, gy: 13.5, w: 1.0, d: 0.4, blocksMovement: false },
  { kind: 'flower_bed', gx: 20.2, gy: 13.5, w: 1.0, d: 0.4, blocksMovement: false },
  { kind: 'flower_bed', gx: 37.4, gy: 13.4, w: 1.3, d: 0.4, blocksMovement: false },
  { kind: 'flower_bed', gx: 40.4, gy: 13.4, w: 1.3, d: 0.4, blocksMovement: false },
  { kind: 'hedge', gx: 25.8, gy: 13.3, w: 0.8, d: 0.4, blocksMovement: true },

  // Authentic Japanese Street Props
  { kind: 'postbox', gx: 15.0, gy: 7.6, blocksMovement: true },
  { kind: 'postbox', gx: 29.6, gy: 24.4, blocksMovement: true },
  { kind: 'bike_rack', gx: 1.2, gy: 5.2, blocksMovement: true },
  { kind: 'bike_rack', gx: 6.7, gy: 3.4, blocksMovement: true },
  { kind: 'bike_rack', gx: 36.4, gy: 5.2, blocksMovement: true },
  { kind: 'bike_rack', gx: 36.5, gy: 17.5, blocksMovement: true },
  { kind: 'bus_stop', gx: 8.4, gy: 12.6, blocksMovement: true },
  { kind: 'bus_stop', gx: 32.8, gy: 8.5, blocksMovement: true },
  { kind: 'bench', gx: 22.8, gy: 7.4, blocksMovement: true },
  { kind: 'bench', gx: 9.8, gy: 18.4, blocksMovement: true },
  { kind: 'bench', gx: 26.2, gy: 17.8, blocksMovement: true },
  { kind: 'bench', gx: 31.8, gy: 17.8, blocksMovement: true },
  { kind: 'stone_lantern', gx: 26.2, gy: 13.8, blocksMovement: false },
  { kind: 'stone_lantern', gx: 31.8, gy: 13.8, blocksMovement: false },
  { kind: 'stone_lantern', gx: 26.2, gy: 18.4, blocksMovement: false },
  { kind: 'stone_lantern', gx: 31.8, gy: 18.4, blocksMovement: false },

  // 16 Glowing Japanese Streetlamps across North Blvd, South Blvd & Vertical Intersections
  { kind: 'streetlamp', gx: 3.4, gy: 9.1, blocksMovement: false },
  { kind: 'streetlamp', gx: 10.5, gy: 9.1, blocksMovement: false },
  { kind: 'streetlamp', gx: 18.5, gy: 9.1, blocksMovement: false },
  { kind: 'streetlamp', gx: 23.1, gy: 9.1, blocksMovement: false },
  { kind: 'streetlamp', gx: 29.8, gy: 9.1, blocksMovement: false },
  { kind: 'streetlamp', gx: 37.6, gy: 9.1, blocksMovement: false },
  { kind: 'streetlamp', gx: 42.6, gy: 9.1, blocksMovement: false },
  { kind: 'streetlamp', gx: 4.0, gy: 19.2, blocksMovement: false },
  { kind: 'streetlamp', gx: 12.2, gy: 19.2, blocksMovement: false },
  { kind: 'streetlamp', gx: 23.1, gy: 19.2, blocksMovement: false },
  { kind: 'streetlamp', gx: 33.4, gy: 19.2, blocksMovement: false },
  { kind: 'streetlamp', gx: 42.4, gy: 19.2, blocksMovement: false },
  { kind: 'streetlamp', gx: 6.4, gy: 22.3, blocksMovement: false },
  { kind: 'streetlamp', gx: 18.8, gy: 22.3, blocksMovement: false },
  { kind: 'streetlamp', gx: 29.8, gy: 22.3, blocksMovement: false },
  { kind: 'streetlamp', gx: 40.4, gy: 22.3, blocksMovement: false },
];

// Ordinary non-story NPCs guarding entrances & populating city blocks
export const TOWN_STATIC_NPCS: TownStaticNpc[] = [
  { label: 'Satpam', gx: 26.8, gy: 7.4, coatColor: '#364d6b', hairColor: '#26201e', capColor: '#24364d' },
  { label: 'Penjaga', gx: 9.0, gy: 6.4, coatColor: '#2c415e', hairColor: '#2c2420', capColor: '#22334a' },
  { label: 'Staf', gx: 15.8, gy: 8.2, coatColor: '#f5efe4', hairColor: '#382a24', apronColor: '#2f6f57' },
  { label: 'Staf Pasar', gx: 20.4, gy: 8.0, coatColor: '#f7f3e6', hairColor: '#332520', apronColor: '#e0862b' },
  { label: 'Karyawan', gx: 38.0, gy: 7.6, coatColor: '#3c4d63', hairColor: '#24201f' },
  { label: 'Montir Sepeda', gx: 10.2, gy: 13.3, coatColor: '#4a7b58', hairColor: '#292220', capColor: '#34593f' },
  { label: 'Penjaga Butik', gx: 20.6, gy: 13.3, coatColor: '#c97b8c', hairColor: '#382624', apronColor: '#fff5f7' },
  { label: 'Staf Furnitur', gx: 38.0, gy: 13.3, coatColor: '#4e7868', hairColor: '#2d2420', apronColor: '#e8d5b0' },
  { label: 'Staf Elektronik', gx: 31.1, gy: 23.4, coatColor: '#2f5c99', hairColor: '#262120', apronColor: '#f0f6fc' },
  { label: 'Koki', gx: 37.2, gy: 23.4, coatColor: '#faf5ec', hairColor: '#2e2420', apronColor: '#b84232' },
  { label: 'Staf Pos', gx: 28.8, gy: 23.4, coatColor: '#cf4d3a', hairColor: '#332924', capColor: '#b83c2b' },
];

// 10 Strolling Residents & Shoppers across North Blvd, South Blvd & Vertical Streets
export const TOWN_WALKERS: TownWalkerConfig[] = [
  { axis: 'x', fixedPos: 12.45, start: 3.4, end: 42.4, speed: 0.48, offset: 0, coatColor: '#4f5d73', hairColor: '#2e2420', bagColor: '#d9a452' },
  { axis: 'x', fixedPos: 9.45, start: 2.0, end: 31.0, speed: 0.38, offset: 11, coatColor: '#8f5d6b', hairColor: '#382824', bagColor: '#f2e8d5' },
  { axis: 'y', fixedPos: 13.7, start: 5.5, end: 27.0, speed: 0.36, offset: 3, coatColor: '#5a785c', hairColor: '#292220' },
  { axis: 'x', fixedPos: 9.55, start: 25.5, end: 43.2, speed: 0.42, offset: 6, coatColor: '#37485e', hairColor: '#24201f', bagColor: '#2e2623' },
  { axis: 'x', fixedPos: 19.45, start: 3.4, end: 42.6, speed: 0.40, offset: 14, coatColor: '#5c7c94', hairColor: '#b8b2a8', bagColor: '#c97b63' },
  { axis: 'y', fixedPos: 35.1, start: 6.0, end: 27.2, speed: 0.36, offset: 2, coatColor: '#9c6f82', hairColor: '#332622' },
  { axis: 'x', fixedPos: 22.45, start: 3.4, end: 42.6, speed: 0.46, offset: 8, coatColor: '#3f6e64', hairColor: '#24201f' },
  { axis: 'y', fixedPos: 2.3, start: 10.2, end: 21.8, speed: 0.34, offset: 5, coatColor: '#c78a4a', hairColor: '#3b2b22' },
  { axis: 'y', fixedPos: 43.8, start: 10.2, end: 21.8, speed: 0.35, offset: 9, coatColor: '#536275', hairColor: '#2a221f', bagColor: '#453830' },
  { axis: 'x', fixedPos: 27.5, start: 3.5, end: 36.0, speed: 0.32, offset: 15, coatColor: '#7d6858', hairColor: '#362c28' },
];

export function isTownCanal(tx: number, ty: number): boolean {
  // Sparkling Canal runs north-south at tx=24, crossed by:
  // - Red North Bridge (ty=9..12)
  // - Red South Bridge (ty=19..22)
  // - South Wooden Footbridge (ty=27..28)
  if (tx === 24 && (ty < 9 || (ty > 12 && ty < 19) || (ty > 22 && ty !== 27 && ty !== 28))) return true;
  return false;
}

export function isTownTileBlocked(tx: number, ty: number): boolean {
  if (tx < 0 || ty < 0 || tx >= TOWN_W || ty >= TOWN_H) return true;
  // Northern railway track (ty <= 1) and outer borders fenced off
  if (ty <= 1 || ty === TOWN_H - 1 || tx === 0 || tx === TOWN_W - 1) {
    if ((ty >= 9 && ty <= 12) || (ty >= 19 && ty <= 22)) {
      if (tx !== 24) return false;
    }
    return true;
  }
  if (isTownCanal(tx, ty)) return true;

  for (const lm of TOWN_LANDMARKS) {
    if (!lm.blocksMovement) continue;
    if (tx >= Math.floor(lm.gx) && tx < Math.ceil(lm.gx + lm.w) && ty >= Math.floor(lm.gy) && ty < Math.ceil(lm.gy + lm.d)) {
      return true;
    }
  }
  for (const d of TOWN_DECORS) {
    if (!d.blocksMovement) continue;
    const dw = d.w ?? 0.7;
    const dd = d.d ?? 0.7;
    if (tx >= Math.floor(d.gx) && tx < Math.ceil(d.gx + dw) && ty >= Math.floor(d.gy) && ty < Math.ceil(d.gy + dd)) {
      return true;
    }
  }
  return false;
}
