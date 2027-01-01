export type TimeBlock = 'pagi' | 'siang' | 'sore' | 'malam';

export type WeatherType = 'cerah' | 'hujan';

export type CareerPath = 'belum_pilih' | 'pekerja' | 'freelance';

export type ScreenMode = 'title' | 'intro' | 'path_select' | 'playing';

export type VocabCategory = 'konbini' | 'kamar' | 'kerja' | 'harian';

export type NpcId = 'kenji' | 'mentor' | 'ibu' | 'hana';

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
  bahasaXp: number;  // 0..350
}

export interface InventoryItem {
  id: string;
  name: string;
  jpId: string;
  qty: number;
  hungerRestore: number;
  healthDelta: number;
}

export interface ChatMessageReply {
  id: string;
  label: string;
  replyToast: string;
  mentalDelta: number;
}

export interface ChatMessage {
  id: string;
  sender: string;
  role: string;
  text: string;
  jpId?: string;
  day: number;
  unread?: boolean;
  replyChoices?: ChatMessageReply[];
  repliedText?: string;
}

export interface DiaryEntry {
  id: string;
  day: number;
  icon: string;
  title: string;
  note: string;
}

export interface NpcBonds {
  kenji: number;  // 0..100
  mentor: number; // 0..100 (Senpai Sato / Ibu Tanaka)
  ibu: number;    // 0..100
  hana: number;   // 0..100 (Obaachan Hana)
}

export type SceneLocation =
  | 'room'
  | 'town'
  | 'konbini'
  | 'warehouse'
  | 'cafe'
  | 'clinic'
  | 'station'
  | 'cityhall'
  | 'laundry'
  | 'bookstore'
  | 'postoffice'
  | 'ramen'
  | 'bakery'
  | 'sento';

export type EndingType =
  | null
  | 'rumah_kedua'
  | 'bintang_karier'
  | 'mandiri'
  | 'pulang_modal'
  | 'burnout';

export interface GameState {
  playerName: string;
  screen: ScreenMode;
  location: SceneLocation;
  introSlide: number;
  day: number;
  timeBlock: TimeBlock;
  weather: WeatherType;
  yen: number;
  totalRemittedYen: number; // Total uang yang dikirim ke Ibu (仕送り)
  rentDueDay: number;
  rentAmount: number;
  path: CareerPath;
  workCount: number;        // Total shift / proyek diselesaikan (untuk Jenjang Karier)
  workStreak: number;       // Hari berturut-turut bekerja (bonus streak)
  lastWorkDay: number;      // Hari terakhir bekerja
  stampCount: number;       // Kartu Stempel 0..2 (tiap ke-3 dapat bonus ¥1.500 + Onigiri)
  catsFound: string[];      // Album 4 Kucing Sakura (mikan, kuro, mochi, sora)
  lastDreamText: string | null;
  stats: GameStats;
  bonds: NpcBonds;
  learnedVocab: string[];
  seenEvents: string[];
  diaryEntries: DiaryEntry[];
  inventory: InventoryItem[];
  decorUnlocked: string[];
  workedToday: boolean;
  calledHomeToday: boolean;
  visitedParkToday: boolean;
  pettedStreetCatToday: boolean;
  usedLaundryToday: boolean;
  registeredAddress: boolean; // Registrasi alamat 住民票 di Balai Kota
  hasInsurance: boolean;      // Kartu Asuransi Kesehatan 保険証 (diskon klinik!)
  hasIcCard: boolean;         // Kartu IC kereta di Stasiun Sakura
  tutorialStep: number;
  messages: ChatMessage[];
  soundEnabled: boolean;
  bgmEnabled: boolean;
  endingReached: EndingType;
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
  nightDiscountEligible?: boolean;
}

export interface CookingRecipe {
  id: string;
  name: string;
  jpTag: string;
  icon: string;
  ingredients: { itemId: string; qty: number }[];
  hungerRestore: number;
  healthDelta: number;
  mentalDelta: number;
  vocabIds: string[];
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
  diaryNote?: string;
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
    bondHana: number;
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
