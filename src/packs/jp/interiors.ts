export type BuildingInteriorId =
  | 'konbini'
  | 'warehouse'
  | 'cafe'
  | 'clinic'
  | 'station'
  | 'cityhall'
  | 'laundry';

export interface InteriorObject {
  id: string;
  action:
    | 'exit_town'
    | 'konbini_shop'
    | 'warehouse_work'
    | 'warehouse_sato'
    | 'warehouse_signs'
    | 'cafe_work'
    | 'cafe_bar'
    | 'cafe_books'
    | 'clinic_doctor'
    | 'clinic_bench'
    | 'clinic_poster'
    | 'station_ticket'
    | 'station_map'
    | 'station_ekiin'
    | 'cityhall_counter'
    | 'cityhall_info'
    | 'laundry_wash'
    | 'laundry_hana';
  name: string;
  icon: string;
  actionLabel: string;
  gx: number;
  gy: number;
  w: number;
  d: number;
  interactX: number;
  interactY: number;
}

export interface BuildingInteriorDef {
  id: BuildingInteriorId;
  name: string;
  hudTag: string;
  jpName: string;
  welcomeBubble: string;
  spawnX: number;
  spawnY: number;
  exitTownX: number;
  exitTownY: number;
  npc: {
    name: string;
    gx: number;
    gy: number;
    shirtColor: string;
    apronColor?: string;
    hairColor: string;
  };
  objects: InteriorObject[];
}

export const BUILDING_INTERIORS: Record<BuildingInteriorId, BuildingInteriorDef> = {
  konbini: {
    id: 'konbini',
    name: 'Konbini 24H',
    hudTag: 'KONBINI 24H',
    jpName: 'コンビニ 24H',
    welcomeBubble: 'Irasshaimase! 🏪',
    spawnX: 4.1,
    spawnY: 4.2,
    exitTownX: 11.5,
    exitTownY: 6.2,
    npc: {
      name: 'Kasir',
      gx: 4.2,
      gy: 1.15,
      shirtColor: '#f5efe4',
      apronColor: '#2f6f57',
      hairColor: '#2d2320',
    },
    objects: [
      {
        id: 'konbini_shelf',
        action: 'konbini_shop',
        name: 'Rak Bento & Onigiri',
        icon: '🍱',
        actionLabel: 'Lihat Rak Makanan & Belanja',
        gx: 0.7,
        gy: 1.2,
        w: 1.1,
        d: 2.8,
        interactX: 2.2,
        interactY: 2.7,
      },
      {
        id: 'konbini_counter',
        action: 'konbini_shop',
        name: 'Meja Kasir & Microwave',
        icon: '🧾',
        actionLabel: 'Ke Kasir Konbini',
        gx: 3.1,
        gy: 0.8,
        w: 2.2,
        d: 1.2,
        interactX: 4.0,
        interactY: 2.3,
      },
      {
        id: 'exit_door',
        action: 'exit_town',
        name: 'Pintu Kaca Otomatis',
        icon: '🚪',
        actionLabel: 'Keluar ke Jalan Kota',
        gx: 4.8,
        gy: 4.1,
        w: 1.0,
        d: 1.3,
        interactX: 4.2,
        interactY: 4.4,
      },
    ],
  },

  warehouse: {
    id: 'warehouse',
    name: 'Gudang Logistik Sato',
    hudTag: 'GUDANG SATO',
    jpName: '物流倉庫',
    welcomeBubble: 'Otsukaresama! 📦',
    spawnX: 4.1,
    spawnY: 4.2,
    exitTownX: 3.1,
    exitTownY: 9.7,
    npc: {
      name: 'Senpai Sato',
      gx: 4.4,
      gy: 1.3,
      shirtColor: '#3f5773',
      apronColor: '#e59a3c',
      hairColor: '#302926',
    },
    objects: [
      {
        id: 'warehouse_belt',
        action: 'warehouse_work',
        name: 'Meja Sortir Paket',
        icon: '📦',
        actionLabel: 'Mulai Shift Sortir 4 Paket',
        gx: 0.9,
        gy: 1.5,
        w: 2.1,
        d: 1.6,
        interactX: 2.5,
        interactY: 3.3,
      },
      {
        id: 'warehouse_sato',
        action: 'warehouse_sato',
        name: 'Meja Kepala Gudang',
        icon: '👨🏻',
        actionLabel: 'Bicara dengan Senpai Sato',
        gx: 3.8,
        gy: 0.9,
        w: 1.5,
        d: 1.2,
        interactX: 4.1,
        interactY: 2.4,
      },
      {
        id: 'warehouse_signs',
        action: 'warehouse_signs',
        name: 'Papan Label Kanji Paket',
        icon: '📋',
        actionLabel: 'Pelajari Label Stiker Paket',
        gx: 0.6,
        gy: 3.9,
        w: 1.2,
        d: 1.2,
        interactX: 2.1,
        interactY: 4.3,
      },
      {
        id: 'exit_door',
        action: 'exit_town',
        name: 'Pintu Gerbang Gudang',
        icon: '🚪',
        actionLabel: 'Keluar ke Jalan Kota',
        gx: 4.8,
        gy: 4.1,
        w: 1.0,
        d: 1.3,
        interactX: 4.2,
        interactY: 4.4,
      },
    ],
  },

  cafe: {
    id: 'cafe',
    name: 'Kafe Kissa Tanaka',
    hudTag: 'KAFE KISSA',
    jpName: '喫茶店',
    welcomeBubble: 'Aroma kopinya wangi sekali! ☕',
    spawnX: 4.1,
    spawnY: 4.2,
    exitTownX: 10.8,
    exitTownY: 9.7,
    npc: {
      name: 'Ibu Tanaka',
      gx: 1.4,
      gy: 1.25,
      shirtColor: '#f7ead6',
      apronColor: '#b8543d',
      hairColor: '#3a2924',
    },
    objects: [
      {
        id: 'cafe_bar',
        action: 'cafe_bar',
        name: 'Bar Kopi Ibu Tanaka',
        icon: '☕',
        actionLabel: 'Pesan Kopi / Ngobrol Ibu Tanaka',
        gx: 0.7,
        gy: 0.9,
        w: 2.1,
        d: 1.5,
        interactX: 2.6,
        interactY: 2.4,
      },
      {
        id: 'cafe_table',
        action: 'cafe_work',
        name: 'Meja Kerja Kafe & Laptop',
        icon: '💻',
        actionLabel: 'Kerjakan Brief Freelance',
        gx: 3.7,
        gy: 1.1,
        w: 1.6,
        d: 1.3,
        interactX: 4.1,
        interactY: 2.6,
      },
      {
        id: 'cafe_books',
        action: 'cafe_books',
        name: 'Rak Majalah & Buku Jepang',
        icon: '📚',
        actionLabel: 'Baca Majalah Jepang (+XP Bahasa)',
        gx: 0.6,
        gy: 3.8,
        w: 1.1,
        d: 1.4,
        interactX: 2.0,
        interactY: 4.2,
      },
      {
        id: 'exit_door',
        action: 'exit_town',
        name: 'Pintu Kafe Kissa',
        icon: '🚪',
        actionLabel: 'Keluar ke Jalan Kota',
        gx: 4.8,
        gy: 4.1,
        w: 1.0,
        d: 1.3,
        interactX: 4.2,
        interactY: 4.4,
      },
    ],
  },

  clinic: {
    id: 'clinic',
    name: 'Klinik & Apotek Sakura',
    hudTag: 'KLINIK SAKURA',
    jpName: 'クリニック',
    welcomeBubble: 'Ruangan klinik bersih dan tenang 🏥',
    spawnX: 4.1,
    spawnY: 4.2,
    exitTownX: 12.8,
    exitTownY: 9.7,
    npc: {
      name: 'Dokter',
      gx: 4.2,
      gy: 1.2,
      shirtColor: '#ffffff',
      apronColor: '#6fa38c',
      hairColor: '#362d2a',
    },
    objects: [
      {
        id: 'clinic_desk',
        action: 'clinic_doctor',
        name: 'Resepsionis & Apotek',
        icon: '🏥',
        actionLabel: 'Periksa Dokter & Ambil Obat',
        gx: 3.2,
        gy: 0.85,
        w: 2.1,
        d: 1.2,
        interactX: 4.0,
        interactY: 2.35,
      },
      {
        id: 'clinic_bench',
        action: 'clinic_bench',
        name: 'Bangku Ruang Tunggu',
        icon: '🪑',
        actionLabel: 'Duduk Istirahat Sebentar',
        gx: 0.9,
        gy: 2.2,
        w: 1.2,
        d: 2.1,
        interactX: 2.4,
        interactY: 3.2,
      },
      {
        id: 'clinic_poster',
        action: 'clinic_poster',
        name: 'Poster Kesehatan Jepang',
        icon: '📋',
        actionLabel: 'Baca Info Kesehatan Jepang',
        gx: 1.3,
        gy: 0.4,
        w: 1.2,
        d: 0.6,
        interactX: 1.9,
        interactY: 1.5,
      },
      {
        id: 'exit_door',
        action: 'exit_town',
        name: 'Pintu Keluar Klinik',
        icon: '🚪',
        actionLabel: 'Keluar ke Jalan Kota',
        gx: 4.8,
        gy: 4.1,
        w: 1.0,
        d: 1.3,
        interactX: 4.2,
        interactY: 4.4,
      },
    ],
  },

  station: {
    id: 'station',
    name: 'Stasiun Sakura',
    hudTag: 'STASIUN SAKURA',
    jpName: 'さくら駅',
    welcomeBubble: 'Suara pengumuman kereta bergema 🚉',
    spawnX: 4.1,
    spawnY: 4.2,
    exitTownX: 7.3,
    exitTownY: 4.8,
    npc: {
      name: 'Pak Ekiin',
      gx: 4.3,
      gy: 1.25,
      shirtColor: '#2c415e',
      apronColor: '#e5bd4b',
      hairColor: '#2a2422',
    },
    objects: [
      {
        id: 'station_ticket',
        action: 'station_ticket',
        name: 'Mesin Tiket & Kartu IC',
        icon: '🎫',
        actionLabel: 'Beli / Isi Kartu IC (切符 · ¥500)',
        gx: 0.7,
        gy: 1.3,
        w: 1.0,
        d: 2.2,
        interactX: 2.1,
        interactY: 2.4,
      },
      {
        id: 'station_map',
        action: 'station_map',
        name: 'Peta Jalur Kereta Tokyo',
        icon: '🗺️',
        actionLabel: 'Pelajari Papan Rute & 出口',
        gx: 1.6,
        gy: 0.4,
        w: 1.4,
        d: 0.6,
        interactX: 2.3,
        interactY: 1.5,
      },
      {
        id: 'station_ekiin',
        action: 'station_ekiin',
        name: 'Loket Petugas Stasiun',
        icon: '👮🏻',
        actionLabel: 'Tanya Rute ke Pak Ekiin',
        gx: 3.4,
        gy: 0.9,
        w: 1.8,
        d: 1.2,
        interactX: 4.0,
        interactY: 2.4,
      },
      {
        id: 'exit_door',
        action: 'exit_town',
        name: 'Pintu Keluar Stasiun (出口)',
        icon: '🚪',
        actionLabel: 'Keluar ke Jalan Kota',
        gx: 4.8,
        gy: 4.1,
        w: 1.0,
        d: 1.3,
        interactX: 4.2,
        interactY: 4.4,
      },
    ],
  },

  cityhall: {
    id: 'cityhall',
    name: 'Balai Kota Sakura',
    hudTag: 'BALAI KOTA',
    jpName: 'さくら区役所',
    welcomeBubble: 'Suasana loket Balai Kota rapi sekali 🏛️',
    spawnX: 4.1,
    spawnY: 4.2,
    exitTownX: 17.1,
    exitTownY: 5.2,
    npc: {
      name: 'Aoi-san',
      gx: 4.1,
      gy: 1.2,
      shirtColor: '#4a647a',
      apronColor: '#f7f3eb',
      hairColor: '#2e2420',
    },
    objects: [
      {
        id: 'cityhall_counter',
        action: 'cityhall_counter',
        name: 'Loket Domisili & Asuransi',
        icon: '🏛️',
        actionLabel: 'Urus Domisili (住民票) & Asuransi (保険証)',
        gx: 3.0,
        gy: 0.85,
        w: 2.3,
        d: 1.25,
        interactX: 3.9,
        interactY: 2.4,
      },
      {
        id: 'cityhall_info',
        action: 'cityhall_info',
        name: 'Rak Panduan Warga Asing',
        icon: '📖',
        actionLabel: 'Baca Buku Panduan Hidup di Jepang',
        gx: 0.7,
        gy: 1.8,
        w: 1.1,
        d: 1.8,
        interactX: 2.2,
        interactY: 2.8,
      },
      {
        id: 'exit_door',
        action: 'exit_town',
        name: 'Pintu Keluar Balai Kota',
        icon: '🚪',
        actionLabel: 'Keluar ke Jalan Kota',
        gx: 4.8,
        gy: 4.1,
        w: 1.0,
        d: 1.3,
        interactX: 4.2,
        interactY: 4.4,
      },
    ],
  },

  laundry: {
    id: 'laundry',
    name: 'Coin Laundry Sakura',
    hudTag: 'COIN LAUNDRY',
    jpName: 'コインランドリー',
    welcomeBubble: 'Hangat dan wangi sabun cuci! 🧺',
    spawnX: 4.1,
    spawnY: 4.2,
    exitTownX: 6.4,
    exitTownY: 9.7,
    npc: {
      name: 'Obaachan Hana',
      gx: 4.3,
      gy: 1.7,
      shirtColor: '#c98899',
      apronColor: '#f7ead6',
      hairColor: '#c8c4be',
    },
    objects: [
      {
        id: 'laundry_wash',
        action: 'laundry_wash',
        name: 'Mesin Cuci & Pengering Koin',
        icon: '🧺',
        actionLabel: 'Cuci & Keringkan Baju (洗濯 · ¥300)',
        gx: 0.7,
        gy: 1.1,
        w: 1.1,
        d: 2.8,
        interactX: 2.2,
        interactY: 2.5,
      },
      {
        id: 'laundry_hana',
        action: 'laundry_hana',
        name: 'Meja Lipat & Obaachan Hana',
        icon: '👵🏻',
        actionLabel: 'Ngobrol Hangat dengan Obaachan Hana',
        gx: 3.4,
        gy: 1.2,
        w: 1.6,
        d: 1.3,
        interactX: 3.8,
        interactY: 2.7,
      },
      {
        id: 'exit_door',
        action: 'exit_town',
        name: 'Pintu Coin Laundry',
        icon: '🚪',
        actionLabel: 'Keluar ke Jalan Kota',
        gx: 4.8,
        gy: 4.1,
        w: 1.0,
        d: 1.3,
        interactX: 4.2,
        interactY: 4.4,
      },
    ],
  },
};
