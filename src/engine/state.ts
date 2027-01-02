import type {
  CareerPath,
  DiaryEntry,
  GameState,
  KonbiniProduct,
  StoryEvent,
  TimeBlock,
  WeatherType,
} from '../types/game';
import { DAILY_STORY_EVENTS } from '../packs/jp/storyEvents';
import { MORNING_DREAMS } from '../packs/jp/cozyLife';
import { createInitialScriptProgress } from './languageSystem';

const STORAGE_KEY = 'merantau_jepang_proto_v2';

export const TIME_ORDER: TimeBlock[] = ['pagi', 'siang', 'sore', 'malam'];

export const DAY_NAMES = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

export const TIME_LABELS: Record<TimeBlock, { label: string; clock: string; icon: string }> = {
  pagi: { label: 'Pagi', clock: '08.00', icon: '🌅' },
  siang: { label: 'Siang', clock: '13.00', icon: '☀️' },
  sore: { label: 'Sore', clock: '17.30', icon: '🌇' },
  malam: { label: 'Malam', clock: '21.00', icon: '🌙' },
};

export interface CareerRankInfo {
  rank: 1 | 2 | 3;
  jpTitle: string;
  label: string;
  bonusYen: number;
  nextCount: number | null;
}

export function getCareerRankInfo(path: CareerPath, workCount: number): CareerRankInfo {
  const isFreelance = path === 'freelance';
  if (workCount >= 6) {
    return {
      rank: 3,
      jpTitle: isFreelance ? '信頼クリエイター' : 'シフトリーダー',
      label: isFreelance ? 'Kreator Rekomendasi' : 'Koordinator Shift',
      bonusYen: isFreelance ? 1400 : 1200,
      nextCount: null,
    };
  }
  if (workCount >= 3) {
    return {
      rank: 2,
      jpTitle: isFreelance ? '常連デザイナー' : '頼れるスタッフ',
      label: isFreelance ? 'Klien Tetap Lokal' : 'Staf Andal',
      bonusYen: isFreelance ? 700 : 600,
      nextCount: 6,
    };
  }
  return {
    rank: 1,
    jpTitle: isFreelance ? '駆け出し' : '新人',
    label: isFreelance ? 'Desainer Pemula' : 'Pemagang Baru',
    bonusYen: 0,
    nextCount: 3,
  };
}

export function getStreakBonusYen(streak: number): number {
  if (streak < 2) return 0;
  return 250 * Math.min(streak, 4);
}

export function isNightDiscountActive(state: GameState): boolean {
  return state.timeBlock === 'malam';
}

export function getKonbiniPrice(
  state: GameState,
  product: KonbiniProduct
): { price: number; discounted: boolean; originalPrice: number } {
  if (isNightDiscountActive(state) && product.nightDiscountEligible) {
    return {
      price: Math.round(product.price * 0.7),
      discounted: true,
      originalPrice: product.price,
    };
  }
  return {
    price: product.price,
    discounted: false,
    originalPrice: product.price,
  };
}

export function addDiaryEntry(
  state: GameState,
  entry: Omit<DiaryEntry, 'id' | 'day'> & { day?: number }
): void {
  const day = entry.day ?? state.day;
  const dup = state.diaryEntries.find((d) => d.day === day && d.title === entry.title);
  if (dup) return;
  state.diaryEntries.unshift({
    id: `diary-${day}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    day,
    icon: entry.icon,
    title: entry.title,
    note: entry.note,
  });
  if (state.diaryEntries.length > 40) {
    state.diaryEntries.length = 40;
  }
}

export function recordWorkCompletion(state: GameState): {
  promotedTo: CareerRankInfo | null;
  rankInfo: CareerRankInfo;
  streakBonusYen: number;
} {
  const prevRank = getCareerRankInfo(state.path, state.workCount).rank;
  if (state.lastWorkDay === state.day - 1) {
    state.workStreak += 1;
  } else if (state.lastWorkDay !== state.day) {
    state.workStreak = 1;
  }
  state.lastWorkDay = state.day;
  state.workCount += 1;

  const rankInfo = getCareerRankInfo(state.path, state.workCount);
  const promotedTo = rankInfo.rank > prevRank ? rankInfo : null;
  const streakBonusYen = getStreakBonusYen(state.workStreak) + (state.lifeGoal === 'mandiri' ? 250 : 0);

  if (promotedTo) {
    addDiaryEntry(state, {
      icon: '🏅',
      title: `Naik Jenjang Karier: Rank ${promotedTo.rank} (${promotedTo.label})`,
      note: `Kerja kerasku diakui! Kini menyandang gelar ${promotedTo.jpTitle} dengan bonus +¥${promotedTo.bonusYen.toLocaleString('id-ID')} per pekerjaan.`,
    });
  }

  return { promotedTo, rankInfo, streakBonusYen };
}

export function advanceStampCard(state: GameState): { completed: boolean; count: number } {
  const next = state.stampCount + 1;
  if (next >= 3) {
    state.stampCount = 0;
    state.yen += 1500;
    const existing = state.inventory.find((i) => i.id === 'onigiri');
    if (existing) {
      existing.qty += 1;
    } else {
      state.inventory.push({
        id: 'onigiri',
        name: 'Onigiri Salmon',
        jpId: 'onigiri',
        qty: 1,
        hungerRestore: 28,
        healthDelta: 2,
      });
    }
    addDiaryEntry(state, {
      icon: '🎟️',
      title: 'Kartu Stempel Penuh! (スタンプカード 3/3)',
      note: 'Tiga shift selesai! Dapat bonus loyalti +¥1.500 dan 1 Onigiri Salmon gratis dari warga Sakura.',
    });
    return { completed: true, count: 3 };
  }
  state.stampCount = next;
  return { completed: false, count: next };
}

export function createInitialState(): GameState {
  return {
    playerName: 'Raka',
    screen: 'title',
    location: 'room',
    introSlide: 0,
    day: 1,
    timeBlock: 'pagi',
    weather: 'cerah',
    yen: 14500,
    totalRemittedYen: 0,
    rentDueDay: 7,
    rentAmount: 18000,
    path: 'belum_pilih',
    lifeGoal: 'keluarga',
    cookedCount: 0,
    workCount: 0,
    workStreak: 0,
    lastWorkDay: 0,
    stampCount: 0,
    catsFound: [],
    lastDreamText: null,
    stats: {
      lapar: 76,
      energi: 88,
      mental: 72,
      kesehatan: 90,
      bahasaXp: 0,
    },
    bonds: {
      kenji: 15,
      mentor: 10,
      ibu: 55,
      hana: 10,
      dimas: 10,
      rina: 10,
    },
    learnedVocab: ['sumimasen', 'ohayou'],
    scriptProgress: createInitialScriptProgress(),
    vocabProgress: {
      sumimasen: { exposures: 1, reviews: 0, mastered: false, lastSeenDay: 1 },
      ohayou: { exposures: 1, reviews: 0, mastered: false, lastSeenDay: 1 },
    },
    recentVocabIds: ['sumimasen', 'ohayou'],
    seenEvents: [],
    storyFlags: [],
    postChapterMode: false,
    diaryEntries: [
      {
        id: 'diary-day1-arrive',
        day: 1,
        icon: '✈️',
        title: 'Hari Pertama di Apartemen Sakura-sou',
        note: 'Koper merah sudah terparkir di kamar 1K. Bahasa Jepang masih nol, tapi langkah pertama resmi dimulai!',
      },
    ],
    inventory: [
      {
        id: 'onigiri',
        name: 'Onigiri Salmon',
        jpId: 'onigiri',
        qty: 1,
        hungerRestore: 28,
        healthDelta: 2,
      },
    ],
    decorUnlocked: [],
    outfitsUnlocked: ['hoodie_sage'],
    equippedOutfit: 'hoodie_sage',
    gadgetsUnlocked: [],
    workedToday: false,
    calledHomeToday: false,
    visitedParkToday: false,
    pettedStreetCatToday: false,
    usedLaundryToday: false,
    registeredAddress: false,
    hasInsurance: false,
    hasIcCard: false,
    tutorialStep: 0,
    messages: [
      {
        id: 'msg-ibu-1',
        sender: 'Ibu (Indonesia)',
        role: 'Keluarga',
        text: 'Nak, sudah sampai kamar dengan selamat? Jangan lupa makan ya, jangan dipaksakan kalau lelah. Ibu selalu doakan dari rumah.',
        day: 1,
        unread: true,
      },
      {
        id: 'msg-dimas-1',
        sender: 'Mas Dimas (Perantau Senior 🇮🇩)',
        role: 'Menara Perkantoran',
        text: 'Halo Raka! Aku Dimas, anak Bandung yang udah 3 tahun kerja di Menara Perkantoran Sakura. Kalau lagi bingung soal 敬語 atau kangen masakan Indo, mampir ke lobi kantorku ya!',
        jpId: 'keigo',
        day: 1,
        unread: true,
        replyChoices: [
          {
            id: 'reply-dimas-siap',
            label: '🇮🇩 Wah lega banget ada senior Indo! Nanti aku mampir Mas!',
            replyToast: 'Kamu: "Wah lega banget ada senior Indo! Nanti aku mampir Mas!" — Mas Dimas: "Mantap Ka, ditunggu di lobi Menara Sakura ya!"',
            mentalDelta: 7,
            bondTarget: 'dimas',
            bondDelta: 12,
          },
          {
            id: 'reply-dimas-tips',
            label: '🙏 Minta tips tahan mental minggu pertama dong Mas!',
            replyToast: 'Mas Dimas: "Kuncinya 3 Ka: jangan malu pakai Translate HP, kejar diskon malam Konbini, dan sering telepon Ibu!"',
            mentalDelta: 6,
            bondTarget: 'dimas',
            bondDelta: 10,
          },
        ],
      },
      {
        id: 'msg-tetangga-1',
        sender: 'Kenji (Kamar 202)',
        role: 'Tetangga',
        text: 'ようこそ！隣に住んでいるケンジです。頑張ってね！',
        jpId: 'ganbatte',
        day: 1,
        unread: true,
      },
      {
        id: 'msg-alumni-1',
        sender: 'Grup Alumni SMA (Indonesia)',
        role: 'Teman',
        text: 'Budi: "Woy Raka beneran udah di Tokyo?! Katanya di sana onigiri enak banget ya? Jangan lupa foto sakura buat grup!"',
        day: 1,
        unread: true,
        replyChoices: [
          {
            id: 'reply-sumimasen',
            label: '🍙 Baru hafal "Sumimasen" doang bro haha',
            replyToast: 'Kamu: "Baru hafal Sumimasen doang bro haha, tapi anginnya seger banget!" — Budi: "Mantap, semangat pejuang yen! 🔥"',
            mentalDelta: 6,
          },
          {
            id: 'reply-sewa',
            label: '🌸 Doain kuat bayar sewa minggu pertama ya!',
            replyToast: 'Kamu: "Doain kuat bayar sewa minggu pertama ya! Nanti kukirimin foto jembatan merah." — Grup rame kirim stiker semangat!',
            mentalDelta: 5,
          },
        ],
      },
    ],
    soundEnabled: true,
    bgmEnabled: false,
    endingReached: null,
  };
}

export function clampStat(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

export function applyStatDelta(
  state: GameState,
  deltas: Partial<{
    lapar: number;
    energi: number;
    mental: number;
    kesehatan: number;
    bahasaXp: number;
    yen: number;
    remitYen: number;
    bondKenji: number;
    bondMentor: number;
    bondIbu: number;
    bondHana: number;
    bondDimas: number;
    bondRina: number;
  }>
): void {
  if (deltas.lapar) state.stats.lapar = clampStat(state.stats.lapar + deltas.lapar);
  if (deltas.energi) state.stats.energi = clampStat(state.stats.energi + deltas.energi);
  if (deltas.mental) state.stats.mental = clampStat(state.stats.mental + deltas.mental);
  if (deltas.kesehatan) state.stats.kesehatan = clampStat(state.stats.kesehatan + deltas.kesehatan);
  if (deltas.bahasaXp)
    state.stats.bahasaXp = Math.max(0, Math.min(350, Math.round(state.stats.bahasaXp + deltas.bahasaXp)));
  if (deltas.yen) state.yen = Math.max(0, Math.round(state.yen + deltas.yen));
  if (deltas.remitYen) state.totalRemittedYen += Math.max(0, Math.round(deltas.remitYen));
  if (deltas.bondKenji) state.bonds.kenji = clampStat(state.bonds.kenji + deltas.bondKenji);
  if (deltas.bondMentor) state.bonds.mentor = clampStat(state.bonds.mentor + deltas.bondMentor);
  if (deltas.bondIbu) state.bonds.ibu = clampStat(state.bonds.ibu + deltas.bondIbu);
  if (deltas.bondHana) state.bonds.hana = clampStat(state.bonds.hana + deltas.bondHana);
  if (deltas.bondDimas) state.bonds.dimas = clampStat(state.bonds.dimas + deltas.bondDimas);
  if (deltas.bondRina) state.bonds.rina = clampStat(state.bonds.rina + deltas.bondRina);
}

export function addStoryFlags(state: GameState, flags?: string[]): void {
  if (!flags || flags.length === 0) return;
  if (!Array.isArray(state.storyFlags)) state.storyFlags = [];
  for (const f of flags) {
    if (f && !state.storyFlags.includes(f)) {
      state.storyFlags.push(f);
    }
  }
}

export function isLifeGoalCompleted(state: GameState): boolean {
  const rank = getCareerRankInfo(state.path, state.workCount).rank;
  const homeItems = state.decorUnlocked.length + state.gadgetsUnlocked.filter((g) => g === 'rice_cooker' || g === 'heater').length;
  const bestLocalBond = Math.max(state.bonds.kenji, state.bonds.hana, state.bonds.rina, state.bonds.dimas);
  const allScripts = Boolean(
    state.scriptProgress?.hiraganaDone && state.scriptProgress?.katakanaDone && state.scriptProgress?.kanjiDone
  );
  if (state.lifeGoal === 'keluarga') {
    return state.totalRemittedYen >= 6000 && state.bonds.ibu >= 80;
  }
  if (state.lifeGoal === 'bahasa') {
    return (state.learnedVocab.length >= 35 || allScripts) && state.registeredAddress && bestLocalBond >= 45;
  }
  // Balanced post-Day-14 rent deduction threshold (¥18.000)
  return homeItems >= 4 && rank >= 3 && state.yen >= 18000;
}

export function getUnlockedMilestones(state: GameState): string[] {
  const out: string[] = [];
  const homeItems = state.decorUnlocked.length + state.gadgetsUnlocked.filter((g) => g === 'rice_cooker' || g === 'heater').length;
  const bestFriend = Math.max(state.bonds.kenji, state.bonds.hana, state.bonds.dimas, state.bonds.rina);
  const hasLv3Bond = state.seenEvents.some((id) => id.startsWith('bond_') && id.endsWith('_3'));
  if (state.day >= 8) out.push('first_rent');
  if (state.registeredAddress && state.hasInsurance) out.push('cityhall_citizen');
  if (state.learnedVocab.length >= 25) out.push('vocab_scholar');
  if (state.cookedCount >= 1) out.push('home_chef');
  if (homeItems >= 3) out.push('cozy_home');
  if (state.outfitsUnlocked.length >= 2 || state.gadgetsUnlocked.includes('mamachari')) out.push('fashion_rider');
  if (bestFriend >= 45) out.push('sakura_friend');
  if (state.catsFound.length >= 4) out.push('cat_whisperer');
  if (
    state.scriptProgress?.hiraganaDone &&
    state.scriptProgress?.katakanaDone &&
    state.scriptProgress?.kanjiDone
  ) {
    out.push('script_master');
  }
  if (hasLv3Bond) out.push('best_friend');
  return out;
}

export function getBondLabel(score: number): string {
  if (score >= 80) return 'Sangat Akrab ❤️';
  if (score >= 50) return 'Akrab 😊';
  if (score >= 25) return 'Kenal Baik 🙂';
  return 'Baru Kenal 👋';
}

export function getPendingMorningEvent(state: GameState): StoryEvent | null {
  for (const ev of DAILY_STORY_EVENTS) {
    if (ev.location !== 'morning') continue;
    if (ev.dayTrigger !== state.day) continue;
    if (state.seenEvents.includes(ev.id)) continue;
    if (ev.pathFilter && ev.pathFilter !== 'all' && ev.pathFilter !== state.path) continue;
    return ev;
  }
  return null;
}

function rollWeatherForDay(day: number): WeatherType {
  if (day === 5 || day === 9 || day === 13) return 'hujan';
  return 'cerah';
}

export function advanceTimeBlock(state: GameState): { wrappedDay: boolean; rentEvent: null | 'paid' | 'failed' } {
  const idx = TIME_ORDER.indexOf(state.timeBlock);
  applyStatDelta(state, { lapar: -10 });

  if (idx < TIME_ORDER.length - 1) {
    state.timeBlock = TIME_ORDER[idx + 1];
    saveGame(state);
    return { wrappedDay: false, rentEvent: null };
  }

  return sleepToNextDay(state);
}

export function sleepToNextDay(state: GameState): { wrappedDay: boolean; rentEvent: null | 'paid' | 'failed' } {
  state.day += 1;
  state.location = 'room';
  state.timeBlock = 'pagi';
  state.weather = rollWeatherForDay(state.day);
  state.workedToday = false;
  state.calledHomeToday = false;
  state.visitedParkToday = false;
  state.pettedStreetCatToday = false;
  state.usedLaundryToday = false;
  state.lastDreamText = MORNING_DREAMS[(Math.max(0, state.day - 2)) % MORNING_DREAMS.length];

  // Reset streak if player skipped yesterday completely
  if (state.lastWorkDay < state.day - 2) {
    state.workStreak = 0;
  }

  const hasLamp = state.decorUnlocked.includes('lamp');
  const hasPlant = state.decorUnlocked.includes('plant');
  const hasPurifier = state.decorUnlocked.includes('air_purifier');
  const hasBonsai = state.decorUnlocked.includes('bonsai');
  const hasHeater = state.gadgetsUnlocked.includes('heater');
  const hasUmbrella = state.gadgetsUnlocked.includes('umbrella');
  const rainPenalty = state.weather === 'hujan' ? (hasUmbrella ? 0 : -3) : 1;
  applyStatDelta(state, {
    energi: 70 + (hasHeater ? 8 : 0),
    lapar: -14,
    mental:
      (hasLamp ? 6 : 0) +
      (hasPlant ? 5 : 0) +
      (hasBonsai ? 4 : 0) +
      (hasHeater ? 6 : 0) +
      (state.stats.lapar < 25 ? -8 : 2) +
      rainPenalty,
    kesehatan: (state.stats.lapar < 20 ? -8 : 5) + (hasPurifier ? 6 : 0),
  });

  // Dynamic messages on milestone days
  if (state.day === 3) {
    state.messages.unshift({
      id: 'msg-rina-day3',
      sender: 'Rina (Desainer Sakura 👩🏻‍🎨)',
      role: 'Butik & Taman Sakura',
      text: 'Halo Raka! Aku Rina, anak desain yang sering nongkrong di Butik Pakaian & Taman Sakura. Kalau lagi senggang, mampir ke Butik yuk—aku ajarin 「タメ口」 (bahasa santai Jepang)!',
      jpId: 'tameguchi',
      day: 3,
      unread: true,
      replyChoices: [
        {
          id: 'reply-rina-gas',
          label: '🎨 Seru banget! Aku mau belajar bahasa santai juga Rina!',
          replyToast: 'Rina: "Yey! Ditunggu di Butik Pakaian atau Taman Sakura ya, Raka! ✨"',
          mentalDelta: 7,
          bondTarget: 'rina',
          bondDelta: 14,
        },
        {
          id: 'reply-rina-style',
          label: '👕 Boleh sekalian minta saran baju gaya Tokyo dong!',
          replyToast: 'Rina: "Siap! Kardigan Navy sama Hoodie Sakura cocok banget buat kamu lho!"',
          mentalDelta: 6,
          bondTarget: 'rina',
          bondDelta: 12,
        },
      ],
    });
  } else if (state.day === 4) {
    state.messages.unshift({
      id: 'msg-cityhall-day4',
      sender: 'Balai Kota Sakura (区役所)',
      role: 'Surat Resmi',
      text: 'Pemberitahuan penduduk baru: mohon segera mendaftarkan alamat 「住民票」 dan mengambil kartu asuransi 「保険証」 di gedung 区役所 utara taman.',
      jpId: 'kuyakusho',
      day: 4,
      unread: true,
    });
  } else if (state.day === 6) {
    state.messages.unshift({
      id: 'msg-kenji-day6',
      sender: 'Kenji (Kamar 202)',
      role: 'Tetangga',
      text: 'もうすぐ「家賃」の日だね！大丈夫ですか？Kalau bingung naik kereta di さくら駅, tanya petugas stasiun saja ya!',
      jpId: 'yachin',
      day: 6,
      unread: true,
    });
  } else if (state.day === 9) {
    state.messages.unshift({
      id: 'msg-ibu-day9',
      sender: 'Ibu (Indonesia)',
      role: 'Keluarga',
      text: 'Sudah masuk minggu kedua ya, Nak! Ibu bangga sekali kamu kuat bertahan. Kalau baju basah karena hujan, jangan lupa ke tempat cuci koin ya.',
      day: 9,
      unread: true,
    });
  } else if (state.day === 12) {
    state.messages.unshift({
      id: 'msg-hana-day12',
      sender: 'Obaachan Hana',
      role: 'Warga Sakura',
      text: '今日は「祭り」の日よ！Datanglah ke dekat Taman Sakura nanti sore untuk melihat lentera merah-putih ya, Nak!',
      jpId: 'matsuri',
      day: 12,
      unread: true,
    });
  } else if (state.day === 14) {
    state.messages.unshift({
      id: 'msg-ibu-day14',
      sender: 'Ibu (Indonesia)',
      role: 'Keluarga',
      text: 'Besok sudah dua minggu penuh kamu di Tokyo! Apa pun hasilnya, Ibu sangat bangga atas keberanianmu melangkah sejauh ini. Tetap jaga kesehatan ya, Nak.',
      day: 14,
      unread: true,
    });
  }

  if (state.stats.mental <= 5 || state.stats.kesehatan <= 5) {
    state.endingReached = 'burnout';
  }

  let rentEvent: null | 'paid' | 'failed' = null;
  if (state.day > state.rentDueDay) {
    if (state.yen >= state.rentAmount) {
      state.yen -= state.rentAmount;
      state.rentDueDay += 7;
      rentEvent = 'paid';
      state.messages.unshift({
        id: `msg-rent-${state.day}`,
        sender: 'Pemilik Apartemen',
        role: 'Tagihan 家賃',
        text: `Pembayaran sewa mingguan sebesar ¥${state.rentAmount.toLocaleString('id-ID')} sudah diterima. Terima kasih!`,
        jpId: 'yachin',
        day: state.day,
        unread: true,
      });
      addDiaryEntry(state, {
        icon: '🏠',
        title: `Sewa Kamar 家賃 Lunas (Hari ${state.day - 1})`,
        note: `Berhasil membayar tagihan sewa mingguan ¥${state.rentAmount.toLocaleString('id-ID')} tepat waktu!`,
      });
    } else {
      rentEvent = 'failed';
      state.endingReached = 'burnout';
    }
  }

  if (!state.endingReached && !state.postChapterMode && state.day >= 15) {
    const careerRank = getCareerRankInfo(state.path, state.workCount).rank;
    const allScripts = Boolean(
      state.scriptProgress?.hiraganaDone && state.scriptProgress?.katakanaDone && state.scriptProgress?.kanjiDone
    );
    if (
      (state.stats.bahasaXp >= 160 || allScripts) &&
      state.yen >= 15000 &&
      state.registeredAddress &&
      state.bonds.kenji >= 45 &&
      state.totalRemittedYen >= 3000
    ) {
      state.endingReached = 'rumah_kedua';
    } else if (isLifeGoalCompleted(state)) {
      state.endingReached = 'impian_tercapai';
    } else if (careerRank >= 3 && state.bonds.mentor >= 60 && state.yen >= 16000) {
      state.endingReached = 'bintang_karier';
    } else if (state.stats.bahasaXp >= 120 && state.yen >= 12000) {
      state.endingReached = 'mandiri';
    } else {
      state.endingReached = 'pulang_modal';
    }
  }

  saveGame(state);
  return { wrappedDay: true, rentEvent };
}

function hydrateState(raw: Partial<GameState>): GameState {
  const base = createInitialState();
  return {
    ...base,
    ...raw,
    lifeGoal:
      raw.lifeGoal === 'keluarga' || raw.lifeGoal === 'bahasa' || raw.lifeGoal === 'mandiri'
        ? raw.lifeGoal
        : base.lifeGoal,
    cookedCount: typeof raw.cookedCount === 'number' ? raw.cookedCount : 0,
    stats: { ...base.stats, ...(raw.stats ?? {}) },
    bonds: { ...base.bonds, ...(raw.bonds ?? {}) },
    workCount: typeof raw.workCount === 'number' ? raw.workCount : 0,
    workStreak: typeof raw.workStreak === 'number' ? raw.workStreak : 0,
    lastWorkDay: typeof raw.lastWorkDay === 'number' ? raw.lastWorkDay : 0,
    stampCount: typeof raw.stampCount === 'number' ? raw.stampCount : 0,
    catsFound: Array.isArray(raw.catsFound) ? raw.catsFound : [],
    lastDreamText: typeof raw.lastDreamText === 'string' ? raw.lastDreamText : null,
    bgmEnabled: typeof raw.bgmEnabled === 'boolean' ? raw.bgmEnabled : false,
    diaryEntries: Array.isArray(raw.diaryEntries) && raw.diaryEntries.length > 0 ? raw.diaryEntries : base.diaryEntries,
    seenEvents: Array.isArray(raw.seenEvents) ? raw.seenEvents : [],
    storyFlags: Array.isArray(raw.storyFlags) ? raw.storyFlags : [],
    postChapterMode: Boolean(raw.postChapterMode),
    learnedVocab: Array.isArray(raw.learnedVocab) ? raw.learnedVocab : base.learnedVocab,
    scriptProgress: raw.scriptProgress
      ? {
          hiraganaLessonsDone: Array.isArray(raw.scriptProgress.hiraganaLessonsDone)
            ? raw.scriptProgress.hiraganaLessonsDone
            : [],
          katakanaLessonsDone: Array.isArray(raw.scriptProgress.katakanaLessonsDone)
            ? raw.scriptProgress.katakanaLessonsDone
            : [],
          kanjiLessonsDone: Array.isArray(raw.scriptProgress.kanjiLessonsDone)
            ? raw.scriptProgress.kanjiLessonsDone
            : [],
          hiraganaDone: Boolean(raw.scriptProgress.hiraganaDone),
          katakanaDone: Boolean(raw.scriptProgress.katakanaDone),
          kanjiDone: Boolean(raw.scriptProgress.kanjiDone),
        }
      : base.scriptProgress,
    vocabProgress:
      raw.vocabProgress && typeof raw.vocabProgress === 'object'
        ? { ...base.vocabProgress, ...raw.vocabProgress }
        : base.vocabProgress,
    recentVocabIds:
      Array.isArray(raw.recentVocabIds) && raw.recentVocabIds.length > 0
        ? raw.recentVocabIds
        : base.recentVocabIds,
    decorUnlocked: Array.isArray(raw.decorUnlocked) ? raw.decorUnlocked : [],
    outfitsUnlocked:
      Array.isArray(raw.outfitsUnlocked) && raw.outfitsUnlocked.length > 0 ? raw.outfitsUnlocked : base.outfitsUnlocked,
    equippedOutfit: typeof raw.equippedOutfit === 'string' ? raw.equippedOutfit : base.equippedOutfit,
    gadgetsUnlocked: Array.isArray(raw.gadgetsUnlocked) ? raw.gadgetsUnlocked : [],
    inventory: Array.isArray(raw.inventory) ? raw.inventory : base.inventory,
    messages: Array.isArray(raw.messages) ? raw.messages : base.messages,
  };
}

export function saveGame(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (!parsed || typeof parsed.day !== 'number') return null;
    return hydrateState(parsed);
  } catch {
    return null;
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function exportSaveCode(state: GameState): string {
  const json = JSON.stringify(state);
  return btoa(unescape(encodeURIComponent(json)));
}

export function importSaveCode(code: string): GameState | null {
  try {
    const json = decodeURIComponent(escape(atob(code.trim())));
    const parsed = JSON.parse(json) as Partial<GameState>;
    if (!parsed || typeof parsed.day !== 'number' || !parsed.stats) return null;
    return hydrateState(parsed);
  } catch {
    return null;
  }
}
