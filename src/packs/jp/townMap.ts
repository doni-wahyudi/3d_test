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
  | 'house_wood';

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

// Expanded 26 x 18 Japanese Suburban Town!
// - Northern Railway Track: gy = 0.2..1.3 (commuter train glides past + utility poles!)
// - Main Wide Asphalt Avenue: gy = 7..9 (2 animated vehicles + 4 zebra crosswalks!)
// - West Side Street: gx = 8.0..9.4 (north & south of avenue)
// - East Side Street: gx = 19.1..20.2 (south of avenue into ramen/bakery row)
// - South Quiet Backstreet Alley: ty = 13 (connects Sento, residential houses, & park footbridge!)
// - Sparkling Neighborhood Canal: gx = 14 (crossed via Red Bridge at gy=6..9 & Wooden Footbridge at ty=13!)
export const TOWN_W = 26;
export const TOWN_H = 18;

export const TOWN_LANDMARKS: TownLandmark[] = [
  // === NORTH SIDE OF MAIN AVENUE ===
  {
    id: 'town_apartment',
    kind: 'apartment',
    name: 'Apartemen 1K (Kamar Raka)',
    jpSign: 'さくら荘',
    icon: '🏠',
    actionLabel: 'Masuk Kamar 1K',
    gx: 1.8,
    gy: 3.1,
    w: 2.8,
    d: 2.0,
    interactX: 3.2,
    interactY: 6.2,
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
    gx: 4.9,
    gy: 4.1,
    w: 0.85,
    d: 0.85,
    interactX: 5.3,
    interactY: 5.8,
    blocksMovement: true,
  },
  {
    id: 'town_station',
    kind: 'station',
    name: 'Stasiun Sakura (Kereta)',
    jpSign: 'さくら駅',
    vocabId: 'densha',
    icon: '🚉',
    actionLabel: 'Masuk ke Dalam Stasiun',
    gx: 5.8,
    gy: 1.8,
    w: 3.0,
    d: 2.0,
    interactX: 7.3,
    interactY: 4.8,
    blocksMovement: true,
  },
  {
    id: 'town_signpost',
    kind: 'signpost',
    name: 'Papan Petunjuk Jalan',
    jpSign: '← 駅 · 商店街 →',
    vocabId: 'eki',
    icon: '🪧',
    actionLabel: 'Baca Papan Petunjuk',
    gx: 7.2,
    gy: 5.3,
    w: 0.65,
    d: 0.65,
    interactX: 7.5,
    interactY: 6.2,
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
    gx: 10.0,
    gy: 3.1,
    w: 3.0,
    d: 2.0,
    interactX: 11.5,
    interactY: 6.2,
    blocksMovement: true,
  },
  {
    id: 'town_cityhall',
    kind: 'cityhall',
    name: 'Balai Kota Sakura',
    jpSign: 'さくら区役所',
    vocabId: 'kuyakusho',
    icon: '🏛️',
    actionLabel: 'Masuk Balai Kota (Domisili & Asuransi)',
    gx: 15.6,
    gy: 2.0,
    w: 3.0,
    d: 2.2,
    interactX: 17.1,
    interactY: 5.2,
    blocksMovement: true,
  },
  {
    id: 'town_bookstore',
    kind: 'bookstore',
    name: 'Toko Buku Aoyama',
    jpSign: '本屋',
    vocabId: 'osusume',
    icon: '📚',
    actionLabel: 'Masuk Toko Buku',
    gx: 19.2,
    gy: 2.8,
    w: 2.6,
    d: 2.0,
    interactX: 20.5,
    interactY: 5.8,
    blocksMovement: true,
  },
  {
    id: 'town_postoffice',
    kind: 'postoffice',
    name: 'Kantor Pos Sakura',
    jpSign: '郵便局',
    icon: '📮',
    actionLabel: 'Masuk Kantor Pos',
    gx: 22.3,
    gy: 3.0,
    w: 2.2,
    d: 2.0,
    interactX: 23.4,
    interactY: 6.0,
    blocksMovement: true,
  },
  {
    id: 'town_cat',
    kind: 'cat',
    catId: 'mikan',
    name: 'Mikan (Kucing Oren)',
    jpSign: 'みかん',
    icon: '🐈',
    actionLabel: 'Elus Mikan si Kucing Oren',
    gx: 15.1,
    gy: 5.5,
    w: 0.7,
    d: 0.7,
    interactX: 15.3,
    interactY: 6.3,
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
    gx: 19.3,
    gy: 5.2,
    w: 0.7,
    d: 0.7,
    interactX: 19.6,
    interactY: 6.0,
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
    gx: 5.9,
    gy: 4.3,
    w: 0.7,
    d: 0.7,
    interactX: 6.3,
    interactY: 5.2,
    blocksMovement: false,
  },

  // === SOUTH SIDE — ROW 1 (MAIN SHOPPING AVENUE) ===
  {
    id: 'town_warehouse',
    kind: 'warehouse',
    name: 'Gudang Logistik Sato',
    jpSign: '物流倉庫',
    vocabId: 'waremono',
    icon: '📦',
    actionLabel: 'Masuk ke Dalam Gudang',
    gx: 1.6,
    gy: 10.6,
    w: 2.9,
    d: 2.0,
    interactX: 3.1,
    interactY: 9.7,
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
    gx: 5.1,
    gy: 10.6,
    w: 2.3,
    d: 2.0,
    interactX: 6.2,
    interactY: 9.7,
    blocksMovement: true,
  },
  {
    id: 'town_cafe',
    kind: 'cafe',
    name: 'Kafe Kissa Tanaka',
    jpSign: '喫茶店',
    vocabId: 'shinpuru',
    icon: '☕',
    actionLabel: 'Masuk ke Dalam Kafe',
    gx: 9.8,
    gy: 10.6,
    w: 2.1,
    d: 2.0,
    interactX: 10.8,
    interactY: 9.7,
    blocksMovement: true,
  },
  {
    id: 'town_clinic',
    kind: 'clinic',
    name: 'Klinik & Apotek Sakura',
    jpSign: 'クリニック',
    vocabId: 'kusuri',
    icon: '🏥',
    actionLabel: 'Masuk ke Dalam Klinik',
    gx: 12.1,
    gy: 10.6,
    w: 1.7,
    d: 2.0,
    interactX: 12.9,
    interactY: 9.7,
    blocksMovement: true,
  },
  {
    id: 'town_park',
    kind: 'park',
    name: 'Taman & Gerbang Torii',
    jpSign: 'さくら公園',
    vocabId: 'ocha',
    icon: '🌳',
    actionLabel: 'Santai di Taman & Sapa Kenji',
    gx: 15.8,
    gy: 10.3,
    w: 2.5,
    d: 2.2,
    interactX: 16.5,
    interactY: 9.6,
    blocksMovement: true,
  },
  {
    id: 'town_ramen',
    kind: 'ramen',
    name: 'Kedai Ramen Sakura',
    jpSign: 'ラーメン',
    icon: '🍜',
    actionLabel: 'Masuk Kedai Ramen',
    gx: 20.5,
    gy: 10.6,
    w: 2.2,
    d: 2.0,
    interactX: 21.6,
    interactY: 9.7,
    blocksMovement: true,
  },
  {
    id: 'town_bakery',
    kind: 'bakery',
    name: 'Toko Roti Pan-ya',
    jpSign: 'パン屋',
    icon: '🍞',
    actionLabel: 'Masuk Toko Roti',
    gx: 23.0,
    gy: 10.6,
    w: 1.9,
    d: 2.0,
    interactX: 23.9,
    interactY: 9.7,
    blocksMovement: true,
  },

  // === SOUTH SIDE — ROW 2 (QUIET BACKSTREET ALLEY ty=13) ===
  {
    id: 'town_sento',
    kind: 'sento',
    name: 'Pemandian Umum Sento',
    jpSign: '銭湯',
    icon: '♨️',
    actionLabel: 'Masuk Pemandian Air Panas',
    gx: 1.8,
    gy: 14.3,
    w: 2.8,
    d: 2.0,
    interactX: 3.2,
    interactY: 13.4,
    blocksMovement: true,
  },
  {
    id: 'town_vending_east',
    kind: 'vending',
    name: 'Mesin Penjual Otomatis (Timur)',
    jpSign: '自動販売機',
    vocabId: 'jidouhanbaiki',
    icon: '🥤',
    actionLabel: 'Beli Minuman Hangat/Dingin',
    gx: 24.0,
    gy: 14.1,
    w: 0.85,
    d: 0.85,
    interactX: 23.3,
    interactY: 13.4,
    blocksMovement: true,
  },
  {
    id: 'town_cat_south',
    kind: 'cat',
    catId: 'kuro',
    name: 'Kuro (Kucing Sento)',
    jpSign: 'くろ',
    icon: '🐈‍⬛',
    actionLabel: 'Elus Kuro di Dekat Sento',
    gx: 5.0,
    gy: 14.5,
    w: 0.7,
    d: 0.7,
    interactX: 5.2,
    interactY: 13.4,
    blocksMovement: false,
  },
];

export const TOWN_DECORS: TownDecorProp[] = [
  // Railway crossing gates & overhead utility poles along northern track
  { kind: 'fumikiri', gx: 4.9, gy: 1.6, blocksMovement: true },
  { kind: 'fumikiri', gx: 9.2, gy: 1.6, blocksMovement: true },
  { kind: 'utility_pole', gx: 2.5, gy: 1.45, blocksMovement: false },
  { kind: 'utility_pole', gx: 11.4, gy: 1.45, blocksMovement: false },
  { kind: 'utility_pole', gx: 18.8, gy: 1.45, blocksMovement: false },
  { kind: 'utility_pole', gx: 24.2, gy: 1.45, blocksMovement: false },

  // Traffic Lights at main west & east intersections
  { kind: 'traffic_light', gx: 9.1, gy: 6.2, blocksMovement: false },
  { kind: 'traffic_light', gx: 19.6, gy: 6.2, blocksMovement: false },

  // Ambient Japanese Suburban Houses (Rumah Warga / Machiya) along south residential row
  { kind: 'house_cream', gx: 5.6, gy: 14.3, w: 2.1, d: 1.9, blocksMovement: true },
  { kind: 'house_wood', gx: 10.0, gy: 14.3, w: 2.8, d: 1.9, blocksMovement: true },
  { kind: 'house_cream', gx: 20.6, gy: 14.3, w: 2.6, d: 1.9, blocksMovement: true },

  // Lush Sakura & Green Street Trees across the 26x18 district
  { kind: 'tree_sakura', gx: 0.7, gy: 2.4, blocksMovement: true },
  { kind: 'tree_green', gx: 0.7, gy: 5.0, blocksMovement: true },
  { kind: 'tree_sakura', gx: 13.1, gy: 2.3, blocksMovement: true },
  { kind: 'tree_sakura', gx: 13.1, gy: 5.0, blocksMovement: true },
  { kind: 'tree_green', gx: 18.7, gy: 2.1, blocksMovement: true },
  { kind: 'tree_sakura', gx: 24.8, gy: 2.5, blocksMovement: true },
  { kind: 'tree_green', gx: 24.8, gy: 5.0, blocksMovement: true },
  { kind: 'tree_green', gx: 0.7, gy: 10.5, blocksMovement: true },
  { kind: 'tree_sakura', gx: 0.7, gy: 14.2, blocksMovement: true },
  { kind: 'tree_sakura', gx: 15.1, gy: 12.2, blocksMovement: true },
  { kind: 'tree_sakura', gx: 18.4, gy: 10.3, blocksMovement: true },
  { kind: 'tree_sakura', gx: 16.0, gy: 15.1, blocksMovement: true },
  { kind: 'tree_green', gx: 17.8, gy: 15.0, blocksMovement: true },
  { kind: 'tree_green', gx: 8.6, gy: 15.3, blocksMovement: true },
  { kind: 'tree_sakura', gx: 24.8, gy: 10.6, blocksMovement: true },

  // Manicured hedges & colorful flower beds
  { kind: 'hedge', gx: 1.4, gy: 5.3, w: 1.2, d: 0.45, blocksMovement: true },
  { kind: 'flower_bed', gx: 4.1, gy: 5.3, w: 0.9, d: 0.42, blocksMovement: false },
  { kind: 'flower_bed', gx: 12.3, gy: 5.3, w: 0.85, d: 0.42, blocksMovement: false },
  { kind: 'flower_bed', gx: 15.7, gy: 4.4, w: 1.0, d: 0.42, blocksMovement: false },
  { kind: 'flower_bed', gx: 17.6, gy: 4.4, w: 1.0, d: 0.42, blocksMovement: false },
  { kind: 'flower_bed', gx: 19.6, gy: 5.0, w: 1.0, d: 0.4, blocksMovement: false },
  { kind: 'flower_bed', gx: 9.7, gy: 10.0, w: 0.9, d: 0.4, blocksMovement: false },
  { kind: 'flower_bed', gx: 22.8, gy: 10.0, w: 0.9, d: 0.4, blocksMovement: false },
  { kind: 'hedge', gx: 15.1, gy: 9.9, w: 0.7, d: 0.4, blocksMovement: true },
  { kind: 'hedge', gx: 6.2, gy: 13.9, w: 1.2, d: 0.35, blocksMovement: false },

  // Authentic Japanese Street Props
  { kind: 'postbox', gx: 9.5, gy: 5.2, blocksMovement: true },
  { kind: 'postbox', gx: 21.8, gy: 5.2, blocksMovement: true },
  { kind: 'bike_rack', gx: 1.1, gy: 4.1, blocksMovement: true },
  { kind: 'bike_rack', gx: 5.1, gy: 2.9, blocksMovement: true },
  { kind: 'bike_rack', gx: 21.6, gy: 14.3, blocksMovement: false },
  { kind: 'bus_stop', gx: 4.5, gy: 9.6, blocksMovement: true },
  { kind: 'bench', gx: 15.3, gy: 11.4, blocksMovement: true },
  { kind: 'bench', gx: 16.5, gy: 14.0, blocksMovement: true },
  { kind: 'stone_lantern', gx: 15.5, gy: 10.0, blocksMovement: false },
  { kind: 'stone_lantern', gx: 18.2, gy: 10.0, blocksMovement: false },
  { kind: 'stone_lantern', gx: 15.2, gy: 14.2, blocksMovement: false },
  { kind: 'stone_lantern', gx: 18.4, gy: 14.2, blocksMovement: false },

  // 10 Glowing Japanese Streetlamps across main avenue & backstreet
  { kind: 'streetlamp', gx: 1.2, gy: 6.1, blocksMovement: false },
  { kind: 'streetlamp', gx: 6.5, gy: 6.1, blocksMovement: false },
  { kind: 'streetlamp', gx: 13.4, gy: 6.1, blocksMovement: false },
  { kind: 'streetlamp', gx: 18.6, gy: 6.1, blocksMovement: false },
  { kind: 'streetlamp', gx: 23.8, gy: 6.1, blocksMovement: false },
  { kind: 'streetlamp', gx: 4.9, gy: 9.3, blocksMovement: false },
  { kind: 'streetlamp', gx: 13.4, gy: 9.3, blocksMovement: false },
  { kind: 'streetlamp', gx: 20.1, gy: 9.3, blocksMovement: false },
  { kind: 'streetlamp', gx: 3.9, gy: 13.1, blocksMovement: false },
  { kind: 'streetlamp', gx: 13.3, gy: 13.1, blocksMovement: false },
];

// Ordinary non-story NPCs guarding entrances & populating town corners
export const TOWN_STATIC_NPCS: TownStaticNpc[] = [
  { label: 'Satpam', gx: 16.0, gy: 5.5, coatColor: '#364d6b', hairColor: '#26201e', capColor: '#24364d' },
  { label: 'Penjaga', gx: 6.4, gy: 5.2, coatColor: '#2c415e', hairColor: '#2c2420', capColor: '#22334a' },
  { label: 'Staf', gx: 10.6, gy: 5.7, coatColor: '#f5efe4', hairColor: '#382a24', apronColor: '#2f6f57' },
  { label: 'Koki', gx: 20.9, gy: 10.0, coatColor: '#faf5ec', hairColor: '#2e2420', apronColor: '#b84232' },
  { label: 'Staf Pos', gx: 24.3, gy: 5.7, coatColor: '#cf4d3a', hairColor: '#332924', capColor: '#b83c2b' },
  { label: 'Warga', gx: 17.5, gy: 13.7, coatColor: '#8d7463', hairColor: '#bdb8b0' },
];

// 7 Strolling Residents across main avenue, side lanes & south backstreet
export const TOWN_WALKERS: TownWalkerConfig[] = [
  { axis: 'x', fixedPos: 9.45, start: 1.2, end: 23.8, speed: 0.44, offset: 0, coatColor: '#4f5d73', hairColor: '#2e2420', bagColor: '#d9a452' },
  { axis: 'x', fixedPos: 6.45, start: 1.5, end: 18.8, speed: 0.36, offset: 9, coatColor: '#8f5d6b', hairColor: '#382824', bagColor: '#f2e8d5' },
  { axis: 'y', fixedPos: 8.65, start: 5.2, end: 13.3, speed: 0.32, offset: 3, coatColor: '#5a785c', hairColor: '#292220' },
  { axis: 'x', fixedPos: 6.55, start: 15.2, end: 24.4, speed: 0.38, offset: 5, coatColor: '#c78a4a', hairColor: '#3b2b22' },
  { axis: 'x', fixedPos: 13.45, start: 2.2, end: 19.6, speed: 0.30, offset: 12, coatColor: '#5c7c94', hairColor: '#b8b2a8', bagColor: '#c97b63' },
  { axis: 'y', fixedPos: 19.6, start: 9.5, end: 13.5, speed: 0.28, offset: 2, coatColor: '#9c6f82', hairColor: '#332622' },
  { axis: 'x', fixedPos: 9.35, start: 14.8, end: 24.2, speed: 0.48, offset: 7, coatColor: '#3f6e64', hairColor: '#24201f' },
];

export function isTownCanal(tx: number, ty: number): boolean {
  // Canal runs north-south at tx=14, crossed by Red Bridge (ty=6..9) AND South Wooden Footbridge (ty=13)
  if (tx === 14 && (ty < 6 || (ty > 9 && ty !== 13))) return true;
  return false;
}

export function isTownTileBlocked(tx: number, ty: number): boolean {
  if (tx < 0 || ty < 0 || tx >= TOWN_W || ty >= TOWN_H) return true;
  // Northern railway track (ty <= 1) is fenced off from walking
  if (ty <= 1 || ty === TOWN_H - 1 || tx === 0 || tx === TOWN_W - 1) {
    if (ty >= 6 && ty <= 9 && tx !== 14) return false;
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
