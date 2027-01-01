export type TimeBlock = 'pagi' | 'siang' | 'sore' | 'malam';

export type WeatherType = 'cerah' | 'hujan';

export type CareerPath = 'belum_pilih' | 'pekerja' | 'freelance';

export type ScreenMode = 'title' | 'intro' | 'path_select' | 'playing';

export type VocabCategory = 'konbini' | 'kamar' | 'kerja' | 'harian';

export type NpcId = 'kenji' | 'mentor' | 'ibu';

export interface VocabEntry {
  id: string;
  jp: string;
  romaji: string;
  meaning: string;
  category: VocabCategory;
  minLevelAuto: number;
  hint: string;
}

export interface RoomObject {
  id: string;
  name: string;
  jpLabelId?: string;
  gridX: number;
  gridY: number;
  width: number;
  depth: number;
  interactX: number;
  interactY: number;
  actionLabel: string;
  icon: string;
}

export interface GameStats {
  lapar: number;     // 0..100
  energi: number;    // 0..100
  mental: number;    // 0..100
  kesehatan: number; // 0..100
  bahasaXp: number;  // 0..300
}

export interface InventoryItem {
  id: string;
  name: string;
  jpId: string;
  qty: number;
  hungerRestore: number;
  healthDelta: number;
}

export interface ChatMessage {
  id: string;
  sender: string;
  role: string;
  text: string;
  jpId?: string;
  day: number;
  unread?: boolean;
}

export interface NpcBonds {
  kenji: number;  // 0..100
  mentor: number; // 0..100 (Senpai Sato / Ibu Tanaka)
  ibu: number;    // 0..100
}

export interface GameState {
  playerName: string;
  screen: ScreenMode;
  introSlide: number;
  day: number;
  timeBlock: TimeBlock;
  weather: WeatherType;
  yen: number;
  totalRemittedYen: number; // Total uang yang dikirim ke Ibu (仕送り)
  rentDueDay: number;
  rentAmount: number;
  path: CareerPath;
  stats: GameStats;
  bonds: NpcBonds;
  learnedVocab: string[];
  seenEvents: string[];
  inventory: InventoryItem[];
  decorUnlocked: string[];
  workedToday: boolean;
  calledHomeToday: boolean;
  visitedParkToday: boolean;
  tutorialStep: number;
  messages: ChatMessage[];
  soundEnabled: boolean;
  endingReached: null | 'mandiri' | 'pulang_modal' | 'burnout';
}

export interface KonbiniProduct {
  id: string;
  vocabId: string;
  price: number;
  icon: string;
  tagColor: string;
  hungerRestore: number;
  healthDelta: number;
  description: string;
}

export interface CashierPrompt {
  id: string;
  vocabId: string;
  jpText: string;
  contextClue: string;
  options: {
    id: string;
    label: string;
    jpReply: string;
    isCorrect: boolean;
    outcomeText: string;
    yenDelta?: number;
    mentalDelta?: number;
    xpDelta?: number;
  }[];
}

export interface ParcelItem {
  id: string;
  vocabId: string;
  labelJp: string;
  visualIcon: string;
  visualHint: string;
  correctZone: 'fragile' | 'cold' | 'express';
}

export interface FreelanceBriefSpec {
  key: 'style' | 'color' | 'deadline';
  label: string;
  correctChoiceId: string;
  choices: { id: string; label: string }[];
}

export interface FreelanceBrief {
  id: string;
  title: string;
  clientName: string;
  jpBrief: string;
  vocabIds: string[];
  contextHint: string;
  specs: FreelanceBriefSpec[];
  rewardYen: number;
  rewardXp: number;
  energyCost: number;
  hungerCost: number;
}

export interface StoryChoice {
  id: string;
  label: string;
  jpHintId?: string;
  outcomeTitle: string;
  outcomeText: string;
  learnVocabIds?: string[];
  deltas?: Partial<{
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
  }>;
  requiresYen?: number;
}

export interface StoryEvent {
  id: string;
  dayTrigger?: number;
  pathFilter?: 'all' | 'pekerja' | 'freelance';
  location: 'morning' | 'park' | 'clinic';
  icon: string;
  speaker: string;
  title: string;
  narrative: string;
  jpQuote?: string;
  vocabIds?: string[];
  contextClue?: string;
  choices: StoryChoice[];
}
