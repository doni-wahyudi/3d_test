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
  | 'vending'
  | 'signpost'
  | 'cat';

export interface TownLandmark {
  id: string;
  kind: TownLandmarkKind;
  name: string;
  jpSign: string;
  vocabId?: string;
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
  | 'fumikiri';

export interface TownDecorProp {
  kind: TownDecorKind;
  gx: number;
  gy: number;
  w?: number;
  d?: number;
  blocksMovement?: boolean;
}

// Expanded 20 x 15 Japanese Suburban Town!
// - Northern Railway Track: gy = 0.2..1.3 (commuter train glides past!)
// - Main Wide Asphalt Avenue: gy = 7..8 (animated kei-car + 3 crosswalks!)
// - Vertical Side Street: gx = 8..9 (north & south of avenue)
// - Sparkling Neighborhood Canal: gx = 14 (crossed via red Japanese bridge across gy = 6..9!)
export const TOWN_W = 20;
export const TOWN_H = 15;

export const TOWN_LANDMARKS: TownLandmark[] = [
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
    name: 'Mesin Penjual Otomatis',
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
    id: 'town_park',
    kind: 'park',
    name: 'Taman & Gerbang Torii',
    jpSign: 'さくら公園',
    vocabId: 'ocha',
    icon: '🌳',
    actionLabel: 'Santai di Taman & Sapa Kenji',
    gx: 15.8,
    gy: 10.3,
    w: 2.4,
    d: 2.2,
    interactX: 16.5,
    interactY: 9.6,
    blocksMovement: true,
  },
  {
    id: 'town_warehouse',
    kind: 'warehouse',
    name: 'Gudang Logistik Sato',
    jpSign: '物流倉庫',
    vocabId: 'waremono',
    icon: '📦',
    actionLabel: 'Masuk ke Dalam Gudang',
    gx: 1.6,
    gy: 10.8,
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
    gx: 5.3,
    gy: 10.8,
    w: 2.3,
    d: 2.0,
    interactX: 6.4,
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
    gy: 10.8,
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
    gy: 10.8,
    w: 1.8,
    d: 2.0,
    interactX: 12.8,
    interactY: 9.7,
    blocksMovement: true,
  },
  {
    id: 'town_cat',
    kind: 'cat',
    name: 'Kucing Oren Jalanan',
    jpSign: 'ねこ',
    icon: '🐈',
    actionLabel: 'Elus Si Kucing Oren',
    gx: 15.1,
    gy: 5.5,
    w: 0.7,
    d: 0.7,
    interactX: 15.3,
    interactY: 6.3,
    blocksMovement: false,
  },
];

export const TOWN_DECORS: TownDecorProp[] = [
  // Railway crossing gate near Station plaza
  { kind: 'fumikiri', gx: 4.9, gy: 1.6, blocksMovement: true },
  { kind: 'fumikiri', gx: 9.2, gy: 1.6, blocksMovement: true },

  // Traffic Light at main intersection
  { kind: 'traffic_light', gx: 9.1, gy: 6.2, blocksMovement: false },

  // Lush Sakura & Green Street Trees across the 20x15 district
  { kind: 'tree_sakura', gx: 0.7, gy: 2.4, blocksMovement: true },
  { kind: 'tree_green', gx: 0.7, gy: 5.0, blocksMovement: true },
  { kind: 'tree_sakura', gx: 13.1, gy: 2.3, blocksMovement: true },
  { kind: 'tree_sakura', gx: 13.1, gy: 5.0, blocksMovement: true },
  { kind: 'tree_green', gx: 18.9, gy: 2.6, blocksMovement: true },
  { kind: 'tree_sakura', gx: 18.9, gy: 5.2, blocksMovement: true },
  { kind: 'tree_green', gx: 0.7, gy: 10.6, blocksMovement: true },
  { kind: 'tree_green', gx: 0.7, gy: 13.1, blocksMovement: true },
  { kind: 'tree_sakura', gx: 15.1, gy: 12.8, blocksMovement: true },
  { kind: 'tree_sakura', gx: 18.7, gy: 10.3, blocksMovement: true },
  { kind: 'tree_sakura', gx: 18.7, gy: 13.0, blocksMovement: true },
  { kind: 'tree_green', gx: 8.6, gy: 13.2, blocksMovement: true },

  // Manicured hedges & colorful flower beds
  { kind: 'hedge', gx: 1.4, gy: 5.3, w: 1.2, d: 0.45, blocksMovement: true },
  { kind: 'flower_bed', gx: 4.1, gy: 5.3, w: 0.9, d: 0.42, blocksMovement: false },
  { kind: 'flower_bed', gx: 12.3, gy: 5.3, w: 0.85, d: 0.42, blocksMovement: false },
  { kind: 'flower_bed', gx: 15.7, gy: 4.4, w: 1.0, d: 0.42, blocksMovement: false },
  { kind: 'flower_bed', gx: 17.6, gy: 4.4, w: 1.0, d: 0.42, blocksMovement: false },
  { kind: 'flower_bed', gx: 9.7, gy: 10.0, w: 0.9, d: 0.4, blocksMovement: false },
  { kind: 'hedge', gx: 15.1, gy: 9.9, w: 0.7, d: 0.4, blocksMovement: true },

  // Authentic Japanese Street Props
  { kind: 'postbox', gx: 9.5, gy: 5.2, blocksMovement: true },
  { kind: 'bike_rack', gx: 1.1, gy: 4.1, blocksMovement: true },
  { kind: 'bike_rack', gx: 5.1, gy: 2.9, blocksMovement: true },
  { kind: 'bus_stop', gx: 4.5, gy: 9.6, blocksMovement: true },
  { kind: 'bench', gx: 15.3, gy: 11.4, blocksMovement: true },
  { kind: 'stone_lantern', gx: 15.5, gy: 10.0, blocksMovement: false },
  { kind: 'stone_lantern', gx: 18.2, gy: 10.0, blocksMovement: false },

  // 6 Glowing Japanese Streetlamps along the avenue
  { kind: 'streetlamp', gx: 1.2, gy: 6.1, blocksMovement: false },
  { kind: 'streetlamp', gx: 6.5, gy: 6.1, blocksMovement: false },
  { kind: 'streetlamp', gx: 13.4, gy: 6.1, blocksMovement: false },
  { kind: 'streetlamp', gx: 18.6, gy: 6.1, blocksMovement: false },
  { kind: 'streetlamp', gx: 4.9, gy: 9.3, blocksMovement: false },
  { kind: 'streetlamp', gx: 13.4, gy: 9.3, blocksMovement: false },
];

export function isTownCanal(tx: number, ty: number): boolean {
  if (tx === 14 && (ty < 6 || ty > 9)) return true;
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
