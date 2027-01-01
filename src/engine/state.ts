import type { GameState, StoryEvent, TimeBlock, WeatherType } from '../types/game';
import { DAILY_STORY_EVENTS } from '../packs/jp/storyEvents';

const STORAGE_KEY = 'merantau_jepang_proto_v2';

export const TIME_ORDER: TimeBlock[] = ['pagi', 'siang', 'sore', 'malam'];

export const DAY_NAMES = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

export const TIME_LABELS: Record<TimeBlock, { label: string; clock: string; icon: string }> = {
  pagi: { label: 'Pagi', clock: '08.00', icon: '🌅' },
  siang: { label: 'Siang', clock: '13.00', icon: '☀️' },
  sore: { label: 'Sore', clock: '17.30', icon: '🌇' },
  malam: { label: 'Malam', clock: '21.00', icon: '🌙' },
};

export function createInitialState(): GameState {
  return {
    playerName: 'Raka',
    screen: 'title',
    introSlide: 0,
    day: 1,
    timeBlock: 'pagi',
    weather: 'cerah',
    yen: 14500,
    totalRemittedYen: 0,
    rentDueDay: 7,
    rentAmount: 18000,
    path: 'belum_pilih',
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
    },
    learnedVocab: ['sumimasen'],
    seenEvents: [],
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
    workedToday: false,
    calledHomeToday: false,
    visitedParkToday: false,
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
        id: 'msg-tetangga-1',
        sender: 'Kenji (Kamar 202)',
        role: 'Tetangga',
        text: 'ようこそ！隣に住んでいるケンジです。頑張ってね！',
        jpId: 'ganbatte',
        day: 1,
        unread: true,
      },
    ],
    soundEnabled: true,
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
  }>
): void {
  if (deltas.lapar) state.stats.lapar = clampStat(state.stats.lapar + deltas.lapar);
  if (deltas.energi) state.stats.energi = clampStat(state.stats.energi + deltas.energi);
  if (deltas.mental) state.stats.mental = clampStat(state.stats.mental + deltas.mental);
  if (deltas.kesehatan) state.stats.kesehatan = clampStat(state.stats.kesehatan + deltas.kesehatan);
  if (deltas.bahasaXp) state.stats.bahasaXp = Math.max(0, Math.min(300, Math.round(state.stats.bahasaXp + deltas.bahasaXp)));
  if (deltas.yen) state.yen = Math.max(0, Math.round(state.yen + deltas.yen));
  if (deltas.remitYen) state.totalRemittedYen += Math.max(0, Math.round(deltas.remitYen));
  if (deltas.bondKenji) state.bonds.kenji = clampStat(state.bonds.kenji + deltas.bondKenji);
  if (deltas.bondMentor) state.bonds.mentor = clampStat(state.bonds.mentor + deltas.bondMentor);
  if (deltas.bondIbu) state.bonds.ibu = clampStat(state.bonds.ibu + deltas.bondIbu);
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
  state.timeBlock = 'pagi';
  state.weather = rollWeatherForDay(state.day);
  state.workedToday = false;
  state.calledHomeToday = false;
  state.visitedParkToday = false;

  const hasLamp = state.decorUnlocked.includes('lamp');
  const hasPlant = state.decorUnlocked.includes('plant');
  applyStatDelta(state, {
    energi: 70,
    lapar: -14,
    mental: (hasLamp ? 6 : 0) + (hasPlant ? 5 : 0) + (state.stats.lapar < 25 ? -8 : 2) + (state.weather === 'hujan' ? -3 : 1),
    kesehatan: state.stats.lapar < 20 ? -8 : 5,
  });

  // Dynamic messages on milestone days
  if (state.day === 4) {
    state.messages.unshift({
      id: 'msg-ibu-day4',
      sender: 'Ibu (Indonesia)',
      role: 'Keluarga',
      text: 'Di sini hujan rintik-rintik. Gimana kerjaan di sana, Nak? Kalau capek, coba jalan-jalan ke taman dekat apartemen biar segar ya.',
      day: 4,
      unread: true,
    });
  } else if (state.day === 6) {
    state.messages.unshift({
      id: 'msg-kenji-day6',
      sender: 'Kenji (Kamar 202)',
      role: 'Tetangga',
      text: 'もうすぐ「家賃」の日だね！大丈夫ですか？',
      jpId: 'yachin',
      day: 6,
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
    } else {
      rentEvent = 'failed';
      state.endingReached = 'burnout';
    }
  }

  if (!state.endingReached && state.day >= 15) {
    if (state.stats.bahasaXp >= 130 && state.yen >= 18000) {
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
    stats: { ...base.stats, ...(raw.stats ?? {}) },
    bonds: { ...base.bonds, ...(raw.bonds ?? {}) },
    seenEvents: Array.isArray(raw.seenEvents) ? raw.seenEvents : [],
    learnedVocab: Array.isArray(raw.learnedVocab) ? raw.learnedVocab : base.learnedVocab,
    decorUnlocked: Array.isArray(raw.decorUnlocked) ? raw.decorUnlocked : [],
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
