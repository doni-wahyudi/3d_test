import type { GameState } from '../../types/game';

/**
 * Data interaksi hangat, humor anak rantau Jepang, Album 4 Kucing Sakura,
 * serta bahan/target untuk 2 Mini-Game Taktil Baru (Jam Ramai Ramen & Racik Warna).
 */

export interface SakuraCatInfo {
  id: 'mikan' | 'kuro' | 'mochi' | 'sora';
  name: string;
  jpName: string;
  spot: string;
  coatColor: string;
  tailColor: string;
  bio: string;
  purrText: string;
}

export const SAKURA_CATS: Record<SakuraCatInfo['id'], SakuraCatInfo> = {
  mikan: {
    id: 'mikan',
    name: 'Mikan',
    jpName: 'みかん (Oren)',
    spot: 'Trotoar depan Balai Kota Sakura',
    coatColor: '#eda052',
    tailColor: '#d98a42',
    bio: 'Kucing oren gemuk yang sering nongkrong dekat jembatan merah sambil menunggu warga lewat.',
    purrText: 'Mikan mendengkur keras sambil menggesekkan pipinya ke sepatumu~ 🍊',
  },
  kuro: {
    id: 'kuro',
    name: 'Kuro',
    jpName: 'くろ (Hitam)',
    spot: 'Gang belakang dekat Pemandian Sento',
    coatColor: '#47434a',
    tailColor: '#333036',
    bio: 'Kucing hitam tenang yang hobi tidur di ubin hangat bekas uap cerobong Sento.',
    purrText: 'Kuro mengedip pelan sekali — tandanya ia percaya padamu! ♨️',
  },
  mochi: {
    id: 'mochi',
    name: 'Mochi',
    jpName: 'もち (Putih Krim)',
    spot: 'Depan Toko Buku Aoyama',
    coatColor: '#faf4e8',
    tailColor: '#e0d3be',
    bio: 'Kucing putih empuk seperti kue mochi; suka duduk rapi di samping rak buku luar.',
    purrText: 'Mochi melingkar di dekat kakimu sambil mengeong halus "Mew~" 📚',
  },
  sora: {
    id: 'sora',
    name: 'Sora',
    jpName: 'そら (Abu Biru)',
    spot: 'Plaza dekat Stasiun Sakura',
    coatColor: '#8d9fb0',
    tailColor: '#6f8294',
    bio: 'Kucing abu-abu yang selalu menyapa komuter pagi dan tidak pernah kaget mendengar suara kereta.',
    purrText: 'Sora mengangkat ekornya tinggi-tinggi menyapamu sebelum kereta melintas! 🚉',
  },
};

export const SAKURA_CAT_LIST: SakuraCatInfo[] = Object.values(SAKURA_CATS);

export const MORNING_DREAMS: string[] = [
  'Semalam Raka mimpi bisa baca seluruh koran Kanji... ternyata cuma brosur diskon bento.',
  'Harinya baru, kaus kakinya masih yang kemarin — yang penting semangat tetap baru!',
  'Semalam mimpi diantar sepiring nasi goreng hangat langsung ke kamar 1K.',
  'Bangun pagi dengar suara kereta komuter dari jauh: rasanya mulai terasa seperti rumah sendiri.',
  'Semalam mimpi kasir Konbini cuma bertanya "Mau tambah sambal?" dalam bahasa Indonesia.',
  'Katanya kalau ketemu semua kucing di Lingkungan Sakura, hari itu bakal penuh keberuntungan.',
  'Pagi baru di Tokyo! Jangan lupa cek apakah malam nanti ada stiker diskon kuning 割引.',
  'Semalam mimpi ngobrol lancar sama Obaachan Hana tanpa jeda mikir. Pelan-pelan pasti bisa!',
];

export function pickContextualMonologue(state: GameState): string {
  const pool: string[] = [];
  if (state.stats.lapar <= 42) {
    pool.push(
      'Perut mulai bunyi pelan... enaknya makan ramen hangat atau masak 自炊 di kamar ya?',
      'Lapar begini, aroma onigiri Konbini pasti kerasa makin menggoda.'
    );
  }
  if (state.stats.energi <= 38) {
    pool.push(
      'Bahu mulai pegal... berendam di Sento (銭湯) atau rebahan di futon kayaknya surga banget.',
      'Nggak kerasa jalan keliling kota lumayan bikin kaki pegal juga ya.'
    );
  }
  if (state.weather === 'hujan') {
    pool.push(
      'Kalau hujan di Tokyo begini, suka tiba-tiba kangen gorengan hangat di pinggir jalan rumah.',
      'Suara hujan di kaca kamar 1K sebenarnya cukup menenangkan juga.'
    );
  }
  if (state.timeBlock === 'malam') {
    pool.push(
      'Sudah jam 9 malam! Waktunya berburu stiker diskon kuning 割引 -30% di Konbini.',
      'Lampu jalan di Lingkungan Sakura kalau malam kelihatan hangat sekali.'
    );
  }
  if (state.location === 'town') {
    pool.push(
      'Angin di atas jembatan merah Sakura selalu bikin pikiran lebih adem.',
      'Warga di sini jalannya cepat-cepat tapi selalu sopan saat berpapasan.',
      'Coba mampir ke Kedai Ramen atau Toko Roti — sekadar sapa penjaganya juga seru!'
    );
  } else if (state.location === 'room') {
    pool.push(
      'Kamar 1K ini memang mungil, tapi segala hal bisa dijangkau tanpa banyak melangkah.',
      'Satu kosakata Jepang baru hari ini, satu pintu baru terbuka besok.'
    );
  }

  pool.push(
    'Sudah hafal bilang "Sumimasen", tapi masih deg-degan kalau dibalas cepat banget.',
    'Semoga Ibu di rumah sehat selalu. Nanti malam telepon sebentar ah.',
    'Kereta di Jepang tepat waktunya bikin kagum tiap kali lewat depan Stasiun Sakura.'
  );

  return pool[Math.floor(Math.random() * pool.length)];
}

// === MINI-GAME #5: JAM RAMAI KEDAI RAMEN (3x2 GRID BAHAN JEPANG) ===
export interface RamenIngredient {
  id: 'shoyu' | 'miso' | 'tamago' | 'chashu' | 'negi' | 'nori';
  jp: string;
  label: string;
  icon: string;
  kind: 'broth' | 'topping';
  color: string;
}

export const RAMEN_INGREDIENTS: RamenIngredient[] = [
  { id: 'shoyu', jp: '醤油', label: 'Kuah Shoyu', icon: '🍲', kind: 'broth', color: '#9c5b32' },
  { id: 'miso', jp: '味噌', label: 'Kuah Miso', icon: '🥣', kind: 'broth', color: '#d48d3b' },
  { id: 'tamago', jp: '卵', label: 'Telur Ajitama', icon: '🥚', kind: 'topping', color: '#f5cc6c' },
  { id: 'chashu', jp: '焼豚', label: 'Irisan Daging', icon: '🥩', kind: 'topping', color: '#c9624b' },
  { id: 'negi', jp: 'ネギ', label: 'Daun Bawang', icon: '🧅', kind: 'topping', color: '#589c62' },
  { id: 'nori', jp: '海苔', label: 'Rumput Laut', icon: '⬛', kind: 'topping', color: '#33423b' },
];

export interface RamenCustomerOrder {
  customerName: string;
  avatar: string;
  jpCall: string;
  items: RamenIngredient['id'][];
}

export const RAMEN_ORDER_POOL: RamenCustomerOrder[] = [
  { customerName: 'Pekerja Kantoran', avatar: '👨🏻‍💼', jpCall: '醤油と卵お願い！', items: ['shoyu', 'tamago'] },
  { customerName: 'Mahasiswi Lokal', avatar: '👩🏻‍🎓', jpCall: '味噌にネギと海苔！', items: ['miso', 'negi', 'nori'] },
  { customerName: 'Pak Supir Van', avatar: '👨🏻', jpCall: '醤油、焼豚、ネギ！', items: ['shoyu', 'chashu', 'negi'] },
  { customerName: 'Obaachan Tetangga', avatar: '👵🏻', jpCall: '味噌と卵で温まりたいわ', items: ['miso', 'tamago'] },
  { customerName: 'Kenji Mampir', avatar: '🧑🏻', jpCall: '醤油・焼豚・海苔セット！', items: ['shoyu', 'chashu', 'nori'] },
  { customerName: 'Pelajar SMA', avatar: '🧑🏻‍🎓', jpCall: '味噌・焼豚・卵！', items: ['miso', 'chashu', 'tamago'] },
];

// === MINI-GAME #6: RACIK WARNA TEMA JEPANG (5 BOTOL TINTA · 6 TETES) ===
export interface PaintBottle {
  id: 'red' | 'yellow' | 'blue' | 'white' | 'black';
  jp: string;
  label: string;
  rgb: [number, number, number];
  hex: string;
}

export const PAINT_BOTTLES: PaintBottle[] = [
  { id: 'red', jp: '赤', label: 'Merah', rgb: [224, 72, 68], hex: '#e04844' },
  { id: 'yellow', jp: '黄', label: 'Kuning', rgb: [248, 206, 68], hex: '#f8ce44' },
  { id: 'blue', jp: '青', label: 'Biru', rgb: [64, 134, 214], hex: '#4086d6' },
  { id: 'white', jp: '白', label: 'Putih', rgb: [252, 248, 240], hex: '#fcf8f0' },
  { id: 'black', jp: '黒', label: 'Hitam', rgb: [54, 48, 46], hex: '#36302e' },
];

export interface ColorMixTarget {
  id: string;
  name: string;
  jpName: string;
  hint: string;
  rgb: [number, number, number];
  hex: string;
}

export const COLOR_TARGETS: ColorMixTarget[] = [
  {
    id: 'sakura_pink',
    name: 'Sakura Pink',
    jpName: '桜色 (Sakura-iro)',
    hint: 'Campurkan Merah + Putih secukupnya agar lembut seperti kelopak bunga sakura.',
    rgb: [243, 189, 183], // ~1 Merah + 2 Putih
    hex: '#f3bdb7',
  },
  {
    id: 'matcha_green',
    name: 'Matcha Hijau',
    jpName: '抹茶色 (Matcha-iro)',
    hint: 'Campurkan Kuning + Biru (bisa tambah sedikit Putih agar hangat seperti teh matcha).',
    rgb: [156, 170, 141], // ~1 Kuning + 1 Biru (atau +Putih)
    hex: '#9caa8d',
  },
  {
    id: 'tokyo_sunset',
    name: 'Senja Tokyo',
    jpName: '夕焼け (Yuuyake)',
    hint: 'Campurkan Merah + Kuning agar hangat seperti langit sore di Lingkungan Sakura.',
    rgb: [236, 139, 68], // ~1 Merah + 1 Kuning
    hex: '#ec8b44',
  },
];

export function computeMixedColor(drops: PaintBottle['id'][]): {
  rgb: [number, number, number];
  hex: string;
} {
  if (drops.length === 0) return { rgb: [245, 238, 224], hex: '#f5eee0' };
  let r = 0;
  let g = 0;
  let b = 0;
  for (const id of drops) {
    const bottle = PAINT_BOTTLES.find((p) => p.id === id);
    if (!bottle) continue;
    r += bottle.rgb[0];
    g += bottle.rgb[1];
    b += bottle.rgb[2];
  }
  const n = drops.length;
  const rr = Math.round(r / n);
  const gg = Math.round(g / n);
  const bb = Math.round(b / n);
  const toHex = (v: number) => v.toString(16).padStart(2, '0');
  return { rgb: [rr, gg, bb], hex: `#${toHex(rr)}${toHex(gg)}${toHex(bb)}` };
}

export function computeColorSimilarity(a: [number, number, number], b: [number, number, number]): number {
  const dist = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const maxDist = 260;
  return Math.max(0, Math.min(100, Math.round((1 - dist / maxDist) * 100)));
}

// === KATALOG PAKAIAN RAKA (BUTIK PAKAIAN SAKURA · 洋服店) ===
export interface OutfitItem {
  id: string;
  name: string;
  jpName: string;
  icon: string;
  price: number;
  coatColor: string;
  sleeveColor: string;
  shirtColor: string;
  pantsColor: string;
  mentalBonus: number;
  desc: string;
}

export const OUTFIT_CATALOG: OutfitItem[] = [
  {
    id: 'hoodie_sage',
    name: 'Jaket Hijau Rantau',
    jpName: 'グリーンジャケット',
    icon: '🧥',
    price: 0,
    coatColor: '#688a68',
    sleeveColor: '#5c7c5d',
    shirtColor: '#fff5e4',
    pantsColor: '#3c4d66',
    mentalBonus: 0,
    desc: 'Jaket andalan Raka sejak hari pertama mendarat di Tokyo. Nyaman & penuh kenangan.',
  },
  {
    id: 'cardigan_navy',
    name: 'Kardigan Navy Tokyo',
    jpName: 'ネイビーカーディガン',
    icon: '👔',
    price: 1800,
    coatColor: '#375375',
    sleeveColor: '#2d4461',
    shirtColor: '#f7f4ec',
    pantsColor: '#4c4640',
    mentalBonus: 10,
    desc: 'Gaya smart-casual ala pekerja kantoran & desainer di Distrik Bisnis Sakura.',
  },
  {
    id: 'coat_camel',
    name: 'Mantel Musim Semi Krem',
    jpName: 'キャメルコート',
    icon: '🧥',
    price: 2400,
    coatColor: '#c98e4b',
    sleeveColor: '#b37a3b',
    shirtColor: '#fffaf0',
    pantsColor: '#3c4452',
    mentalBonus: 14,
    desc: 'Mantel hangat warna karamel yang keren dipakai jalan sore melintasi jembatan merah.',
  },
  {
    id: 'haori_indigo',
    name: 'Haori Indigo Matsuri',
    jpName: '藍色の羽織',
    icon: '👘',
    price: 3200,
    coatColor: '#4a4e8c',
    sleeveColor: '#3b3e73',
    shirtColor: '#f5e6cc',
    pantsColor: '#2f324a',
    mentalBonus: 18,
    desc: 'Jaket haori modern warna nila khas Jepang — bikin percaya diri saat festival maupun santai!',
  },
  {
    id: 'hoodie_sakura',
    name: 'Hoodie Sakura Pastel',
    jpName: '桜パーカー',
    icon: '🌸',
    price: 1600,
    coatColor: '#d98a9b',
    sleeveColor: '#c27486',
    shirtColor: '#fff7f8',
    pantsColor: '#4c576e',
    mentalBonus: 10,
    desc: 'Hoodie katun lembut warna kelopak sakura — hangat & santai buat nongkrong di kafe.',
  },
  {
    id: 'flannel_autumn',
    name: 'Kemeja Flanel Kotak Hangat',
    jpName: 'フランネルシャツ',
    icon: '🧣',
    price: 1900,
    coatColor: '#a84c3c',
    sleeveColor: '#8f3d2f',
    shirtColor: '#faf0dc',
    pantsColor: '#3d4f63',
    mentalBonus: 12,
    desc: 'Kemeja flanel merah bata klasik gaya Shimokitazawa, cocok buat eksplorasi blok kota.',
  },
  {
    id: 'yukata_summer',
    name: 'Yukata Musim Panas Bambu',
    jpName: '竹柄の浴衣',
    icon: '🎋',
    price: 2900,
    coatColor: '#3d7a72',
    sleeveColor: '#2f635c',
    shirtColor: '#f2e8c9',
    pantsColor: '#2c544f',
    mentalBonus: 16,
    desc: 'Yukata hijau toska adem khas malam festival kembang api & pemandian Sento.',
  },
  {
    id: 'suit_tokyo',
    name: 'Setelan Jas Kantoran Tokyo',
    jpName: 'ビジネススーツ',
    icon: '💼',
    price: 3400,
    coatColor: '#2c3545',
    sleeveColor: '#222a38',
    shirtColor: '#ffffff',
    pantsColor: '#232b38',
    mentalBonus: 20,
    desc: 'Jas rapi ala eksekutif Menara Perkantoran Sakura — tampil super profesional!',
  },
];

export function getOutfitById(id?: string): OutfitItem {
  return OUTFIT_CATALOG.find((o) => o.id === id) ?? OUTFIT_CATALOG[0];
}

