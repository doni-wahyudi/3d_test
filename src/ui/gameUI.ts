import type { CareerPath, GameState, LifeGoal, ScriptStage } from '../types/game';
import {
  CASHIER_PROMPTS,
  COOKING_RECIPES,
  DECOR_CATALOG,
  FREELANCE_BRIEFS,
  INTRO_SLIDES,
  KONBINI_PRODUCTS,
  PARCEL_POOL,
} from '../packs/jp/scenarios';
import {
  CAREER_STORY_EVENTS,
  getAvailableBondEvents,
  getClinicEvent,
  getNpcAvailableBondEvent,
  getPendingCareerStoryEvent,
  LIFE_GOAL_DEFS,
  MILESTONE_DEFS,
  NPC_BOND_EVENTS,
  PARK_ENCOUNTERS,
  SIDE_STORY_EVENTS,
  STORY_FLAG_LABELS,
} from '../packs/jp/storyEvents';
import { JP_VOCAB, JP_VOCAB_LIST } from '../packs/jp/vocab';
import { getLessonsByStage, SCRIPT_LESSONS, SCRIPT_STAGE_META } from '../packs/jp/scriptCurriculum';
import {
  completeScriptLesson,
  formatSentenceWithVocab,
  formatVocabChipHTML,
  getActiveScriptStage,
  getLanguageLevel,
  getMasteredVocabCount,
  getNeedsReviewVocabIds,
  getScriptLabel,
  getStageLessonStats,
  getVocabExposure,
  getVocabScript,
  isChoiceLanguageUnlocked,
  isScriptStageUnlocked,
  isVocabMastered,
  isVocabUnderstood,
  learnVocab,
  MASTERY_EXPOSURE_THRESHOLD,
  recordInteractionVocab,
  renderInteractionVocabStripHTML,
  reviewFlashcardVocab,
  type InteractionVocabSpot,
} from '../engine/languageSystem';
import {
  addDiaryEntry,
  addStoryFlags,
  advanceStampCard,
  advanceTimeBlock,
  applyStatDelta,
  clearSave,
  createInitialState,
  DAY_NAMES,
  exportSaveCode,
  getBondLabel,
  getCareerRankInfo,
  getKonbiniPrice,
  getPendingMorningEvent,
  getStreakBonusYen,
  getUnlockedMilestones,
  importSaveCode,
  isLifeGoalCompleted,
  isNightDiscountActive,
  loadGame,
  recordWorkCompletion,
  saveGame,
  sleepToNextDay,
  TIME_LABELS,
} from '../engine/state';
import { cozyAudio } from '../engine/audio';
import {
  buildColorMixState,
  buildFlashcardQuiz,
  buildRamenRushState,
  pickNextRamenOrder,
  renderColorMixHTML,
  renderFlashcardQuizHTML,
  renderFlashcardReviewHTML,
  renderFreelanceBuilderHTML,
  renderKonbiniCashierHTML,
  renderParcelSortHTML,
  renderRamenRushHTML,
  renderScriptLessonHTML,
  renderStoryEventHTML,
  type ColorMixModalState,
  type FlashcardQuizModalState,
  type FlashcardReviewModalState,
  type FreelanceBuilderModalState,
  type KonbiniCashierModalState,
  type ParcelSortModalState,
  type RamenRushModalState,
  type ScriptLessonModalState,
  type StoryEventModalState,
} from './minigames';
import {
  COLOR_TARGETS,
  computeColorSimilarity,
  computeMixedColor,
  OUTFIT_CATALOG,
  pickContextualMonologue,
  SAKURA_CAT_LIST,
  SAKURA_CATS,
  type PaintBottle,
  type RamenIngredient,
} from '../packs/jp/cozyLife';
import { TOWN_LANDMARKS, type TownLandmark } from '../packs/jp/townMap';
import { BUILDING_INTERIORS, type BuildingInteriorId, type InteriorObject } from '../packs/jp/interiors';
import {
  BAKERY_CATALOG,
  BIKESHOP_CATALOG,
  BOOKSTORE_CATALOG,
  CAFE_MENU_CATALOG,
  ELECTRONICS_CATALOG,
  RAMEN_MENU_CATALOG,
  SUPERMARKET_CATALOG,
  VENDING_CATALOG,
  type InstantShopItem,
} from '../packs/jp/shops';
import { GAME_ART, HUD_SVG } from './assets';

export type ActiveModal =
  | null
  | { type: 'futon' }
  | { type: 'desk' }
  | { type: 'kitchen' }
  | { type: 'board' }
  | { type: 'door' }
  | { type: 'phone' }
  | { type: 'vocab' }
  | { type: 'diary' }
  | { type: 'flow_guide' }
  | { type: 'code_import' }
  | { type: 'town_map' }
  | { type: 'vending'; translated: boolean }
  | { type: 'signpost'; translated: boolean }
  | { type: 'cityhall_reg'; translated: boolean }
  | { type: 'place_visit'; place: 'warehouse' | 'cafe' }
  | { type: 'konbini_shop'; translated: boolean }
  | { type: 'clothing_shop' }
  | { type: 'furniture_shop' }
  | { type: 'supermarket_shop' }
  | { type: 'electronics_shop' }
  | { type: 'bikeshop_shop' }
  | { type: 'bakery_shop' }
  | { type: 'ramen_shop' }
  | { type: 'bookstore_shop' }
  | KonbiniCashierModalState
  | ParcelSortModalState
  | FreelanceBuilderModalState
  | FlashcardQuizModalState
  | FlashcardReviewModalState
  | ScriptLessonModalState
  | RamenRushModalState
  | ColorMixModalState
  | StoryEventModalState
  | { type: 'event_notice'; title: string; body: string; icon: string; vocabIds?: string[]; vocabSpots?: InteractionVocabSpot[] };

export interface UICallbacks {
  onBubble: (text: string) => void;
  onFloat?: (text: string, color?: string) => void;
  onStateReplaced: (newState: GameState) => void;
  onQuickWalkTo: (objId: string) => void;
  onEnterTown: () => void;
  onEnterRoom: () => void;
  onSyncLocationAfterSleep: () => void;
}

export class GameUI {
  private root: HTMLElement;
  private state: GameState;
  private callbacks: UICallbacks;
  public activeModal: ActiveModal = null;
  private toastText: string | null = null;
  private toastTimer: number | null = null;
  private cashierInterval: number | null = null;
  private ramenInterval: number | null = null;
  private monologueText: string | null = null;
  private monologueHideTimer: number | null = null;
  private notepadCollapsed = false;
  private compassMinimized = false;
  private mapFilter: 'all' | 'kerja' | 'makan' | 'warga' | 'santai' = 'all';
  private diaryTab: 'goals' | 'notes' | 'cats' | 'milestones' = 'goals';
  private vocabTab: 'curriculum' | 'flashcards' | 'catalog' = 'curriculum';
  private vocabFilter: 'all' | 'hiragana' | 'katakana' | 'kanji' | 'learning' | 'mastered' = 'all';
  private currentInteractionSpots: InteractionVocabSpot[] = [];
  private confirmResetPending = false;
  private selectedPathDraft: CareerPath = 'pekerja';
  private selectedGoalDraft: LifeGoal = 'bahasa';

  private emitFloat(text: string, color = '#2f6f57'): void {
    this.callbacks.onFloat?.(text, color);
  }

  constructor(root: HTMLElement, state: GameState, callbacks: UICallbacks) {
    this.root = root;
    this.state = state;
    this.callbacks = callbacks;
    this.render();
    window.setInterval(() => {
      if (this.state.screen === 'playing' && !this.activeModal && !this.state.endingReached) {
        this.showMonologue(pickContextualMonologue(this.state));
      }
    }, 14500);
  }

  private showMonologue(text: string): void {
    this.monologueText = text;
    if (this.monologueHideTimer) window.clearTimeout(this.monologueHideTimer);
    this.monologueHideTimer = window.setTimeout(() => {
      this.monologueText = null;
      this.render();
    }, 5500);
    this.render();
  }

  public setStateRef(state: GameState): void {
    this.state = state;
    this.stopCashierTimer();
    this.stopRamenTimer();
    this.confirmResetPending = false;
    this.render();
  }

  private attachInteractionVocab(modal: ActiveModal, prevType: string | null): void {
    if (!modal) {
      this.currentInteractionSpots = [];
      return;
    }
    // Avoid double-counting exposure when toggling translate on the same open modal
    const sameModalReopen = prevType === modal.type;
    let preferredIds: string[] | null = null;

    switch (modal.type) {
      case 'story_event':
        if (!modal.vocabSpots) {
          const spots = recordInteractionVocab(
            this.state,
            modal.event.vocabIds && modal.event.vocabIds.length > 0
              ? modal.event.vocabIds
              : ['konnichiwa', 'onegaishimasu', 'arigatou'],
            2
          );
          modal.vocabSpots = spots;
          this.currentInteractionSpots = spots;
          saveGame(this.state);
        } else {
          this.currentInteractionSpots = modal.vocabSpots;
        }
        return;
      case 'event_notice':
        if (!modal.vocabSpots) {
          const spots = recordInteractionVocab(
            this.state,
            modal.vocabIds && modal.vocabIds.length > 0
              ? modal.vocabIds
              : ['konnichiwa', 'onegaishimasu', 'arigatou', 'ohayou'],
            2
          );
          modal.vocabSpots = spots;
          this.currentInteractionSpots = spots;
          saveGame(this.state);
        } else {
          this.currentInteractionSpots = modal.vocabSpots;
        }
        return;
      case 'konbini_shop':
        preferredIds = ['irasshaimase', 'konbini', 'onigiri', 'reji', 'waribiki'];
        break;
      case 'clothing_shop':
        preferredIds = ['irasshaimase', 'saizu', 'tameguchi', 'osusume'];
        break;
      case 'furniture_shop':
        preferredIds = ['irasshaimase', 'wafuu', 'shinpuru', 'yachin'];
        break;
      case 'supermarket_shop':
        preferredIds = ['irasshaimase', 'yasai', 'tamago', 'waribiki', 'reji'];
        break;
      case 'electronics_shop':
        preferredIds = ['irasshaimase', 'osusume', 'reibou', 'danbou'];
        break;
      case 'bikeshop_shop':
        preferredIds = ['irasshaimase', 'sumimasen', 'saizu', 'shashin'];
        break;
      case 'bakery_shop':
        preferredIds = ['irasshaimase', 'oishii', 'onegaishimasu', 'tamago_sando'];
        break;
      case 'ramen_shop':
        preferredIds = ['raamen', 'oishii', 'onegaishimasu', 'itadakimasu'];
        break;
      case 'bookstore_shop':
        preferredIds = ['osusume', 'nikki', 'teinei', 'yume'];
        break;
      case 'vending':
        preferredIds = ['tsumetai', 'koohii', 'ocha', 'jidouhanbaiki'];
        break;
      case 'signpost':
        preferredIds = ['eki', 'deguchi', 'gomi', 'densha'];
        break;
      case 'cityhall_reg':
        preferredIds = ['onegaishimasu', 'kuyakusho', 'juminhyo', 'hokensho'];
        break;
      case 'place_visit':
        preferredIds =
          modal.place === 'cafe'
            ? ['koohii', 'konnichiwa', 'shinpuru', 'wafuu']
            : ['ohayou', 'otsukaresama', 'waremono', 'kakunin'];
        break;
      default:
        this.currentInteractionSpots = [];
        return;
    }

    if (preferredIds && !sameModalReopen) {
      this.currentInteractionSpots = recordInteractionVocab(this.state, preferredIds, 2);
      saveGame(this.state);
    }
  }

  public openModal(modal: ActiveModal): void {
    const prevType = this.activeModal?.type ?? null;
    this.stopCashierTimer();
    this.stopRamenTimer();
    this.monologueText = null;
    this.confirmResetPending = false;
    this.attachInteractionVocab(modal, prevType);
    this.activeModal = modal;
    cozyAudio.playTap();
    this.render();
    if (modal?.type === 'konbini_cashier' && !modal.result) {
      this.startCashierTimer();
    } else if (modal?.type === 'ramen_rush' && !modal.finished) {
      this.startRamenTimer();
    }
  }

  public closeModal(): void {
    this.stopCashierTimer();
    this.stopRamenTimer();
    this.confirmResetPending = false;
    this.activeModal = null;
    this.render();
  }

  public handleTownLandmark(lm: TownLandmark): void {
    const s = this.state;
    switch (lm.kind) {
      case 'konbini':
        this.openModal({ type: 'konbini_shop', translated: false });
        break;
      case 'warehouse':
        if (s.path === 'pekerja') {
          if (s.workedToday) {
            this.showToast('Shift gudang hari ini sudah selesai. Istirahat atau jelajahi kota!');
            this.callbacks.onBubble('Shift hari ini sudah beres 📦');
          } else if (s.stats.energi < 25) {
            cozyAudio.playAwkward();
            this.showToast('Energi terlalu rendah (<25%)! Pulang tidur di Futon atau beli minuman.');
          } else {
            const shuffled = [...PARCEL_POOL].sort(() => Math.random() - 0.5);
            const extra = shuffled[Math.floor(Math.random() * shuffled.length)];
            const parcels = [...shuffled, extra];
            this.openModal({
              type: 'parcel_sort',
              parcels,
              index: 0,
              correctCount: 0,
              combo: 0,
              maxCombo: 0,
              translatedCurrent: false,
              lastFeedback: null,
            });
          }
        } else {
          this.openModal({ type: 'place_visit', place: 'warehouse' });
        }
        break;
      case 'cafe':
        if (s.path === 'freelance') {
          if (s.workedToday) {
            this.openModal({ type: 'place_visit', place: 'cafe' });
          } else if (s.stats.energi < 25) {
            cozyAudio.playAwkward();
            this.showToast('Energi terlalu rendah (<25%)! Pulang tidur atau beli kopi dulu.');
          } else {
            const brief = FREELANCE_BRIEFS[(s.day - 1) % FREELANCE_BRIEFS.length];
            this.openModal({
              type: 'freelance_builder',
              brief,
              selections: {},
              translated: false,
            });
          }
        } else {
          this.openModal({ type: 'place_visit', place: 'cafe' });
        }
        break;
      case 'park': {
        const parkBondEv = getNpcAvailableBondEvent(s, 'kenji') ?? getNpcAvailableBondEvent(s, 'hana');
        if (parkBondEv) {
          this.openModal({
            type: 'story_event',
            event: parkBondEv,
            translated: false,
            advanceSlotOnClose: false,
          });
          break;
        }
        if (s.visitedParkToday) {
          cozyAudio.playTap();
          this.callbacks.onBubble('Kenji melambai di taman! 👋');
          this.showToast('Kamu sudah bersantai di taman hari ini. Kenji menyapamu: "Ganbatte ne!"');
        } else {
          s.visitedParkToday = true;
          const ev = PARK_ENCOUNTERS[(s.day - 1) % PARK_ENCOUNTERS.length];
          this.openModal({
            type: 'story_event',
            event: ev,
            translated: false,
            advanceSlotOnClose: true,
          });
        }
        break;
      }
      case 'clinic':
        this.openModal({
          type: 'story_event',
          event: getClinicEvent(s.hasInsurance),
          translated: false,
          advanceSlotOnClose: true,
        });
        break;
      case 'vending':
        this.openModal({ type: 'vending', translated: false });
        break;
      case 'signpost':
        this.openModal({ type: 'signpost', translated: false });
        break;
      case 'cat': {
        cozyAudio.playSuccess();
        const catId = lm.catId ?? 'mikan';
        const cat = SAKURA_CATS[catId];
        if (!s.catsFound.includes(catId)) {
          s.catsFound.push(catId);
          applyStatDelta(s, { mental: 6, bahasaXp: 4 });
          addDiaryEntry(s, {
            icon: '🐾',
            title: `Bertemu Kucing Sakura: ${cat.name} (${s.catsFound.length}/4)`,
            note: `${cat.bio} Ditemui di ${cat.spot}.`,
          });
          if (s.catsFound.length >= 4) {
            applyStatDelta(s, { mental: 15 });
            addDiaryEntry(s, {
              icon: '🏆',
              title: 'Sahabat Kucing Sakura (4/4 Lengkap!)',
              note: 'Semua kucing Lingkungan Sakura (Mikan, Kuro, Mochi, dan Sora) kini akrab denganmu! (+15 Mental)',
            });
            this.showToast(`🏆 Album Kucing Lengkap 4/4! ${cat.name} mendengkur bahagia! (+21 Mental)`);
          } else {
            this.showToast(`🐾 Kucing Baru di Album (${s.catsFound.length}/4): ${cat.name}! ${cat.purrText}`);
          }
          saveGame(s);
        } else if (!s.pettedStreetCatToday) {
          s.pettedStreetCatToday = true;
          applyStatDelta(s, { mental: 4 });
          saveGame(s);
          this.showToast(`${cat.purrText} (+4 Mental)`);
        } else {
          this.showToast(cat.purrText);
        }
        this.callbacks.onBubble(`Halo ${cat.name}! 🐈`);
        this.emitFloat(`♥♥♥ ${cat.name}!`, '#d8556a');
        this.render();
        break;
      }
    }
  }

  public handleInteriorAction(action: InteriorObject['action']): void {
    const s = this.state;
    switch (action) {
      case 'exit_town':
        this.callbacks.onEnterTown();
        break;
      case 'konbini_shop':
        this.openModal({ type: 'konbini_shop', translated: false });
        break;
      case 'warehouse_work': {
        const lm = TOWN_LANDMARKS.find((l) => l.kind === 'warehouse');
        if (lm) this.handleTownLandmark(lm);
        break;
      }
      case 'warehouse_sato': {
        const careerEv = getPendingCareerStoryEvent(s);
        if (careerEv && careerEv.pathFilter === 'pekerja') {
          this.openModal({ type: 'story_event', event: careerEv, translated: false, advanceSlotOnClose: false });
          break;
        }
        const mentorBond = getNpcAvailableBondEvent(s, 'mentor');
        if (mentorBond && s.path === 'pekerja') {
          this.openModal({ type: 'story_event', event: mentorBond, translated: false, advanceSlotOnClose: false });
          break;
        }
        this.openModal({ type: 'place_visit', place: 'warehouse' });
        break;
      }
      case 'warehouse_signs':
        cozyAudio.playSuccess();
        learnVocab(s, 'waremono');
        learnVocab(s, 'reizou');
        learnVocab(s, 'shikyuu');
        applyStatDelta(s, { bahasaXp: 8 });
        saveGame(s);
        this.showToast('Mempelajari stiker gudang: 割れ物注意 · 冷蔵 · 至急 (+8 XP Bahasa)');
        this.callbacks.onBubble('Sekarang paham stiker paket! 📦');
        this.render();
        break;
      case 'cafe_work': {
        const lm = TOWN_LANDMARKS.find((l) => l.kind === 'cafe');
        if (lm) this.handleTownLandmark(lm);
        break;
      }
      case 'cafe_bar': {
        const careerEv = getPendingCareerStoryEvent(s);
        if (careerEv && careerEv.pathFilter === 'freelance') {
          this.openModal({ type: 'story_event', event: careerEv, translated: false, advanceSlotOnClose: false });
          break;
        }
        const mentorBond = getNpcAvailableBondEvent(s, 'mentor');
        if (mentorBond && s.path === 'freelance') {
          this.openModal({ type: 'story_event', event: mentorBond, translated: false, advanceSlotOnClose: false });
          break;
        }
        this.openModal({ type: 'place_visit', place: 'cafe' });
        break;
      }
      case 'cafe_books':
        cozyAudio.playSuccess();
        learnVocab(s, 'shinpuru');
        learnVocab(s, 'wafuu');
        applyStatDelta(s, { bahasaXp: 8, mental: 6 });
        saveGame(s);
        this.showToast('Membaca majalah desain Jepang di Kafe Kissa! (+8 XP Bahasa, +6 Mental)');
        this.callbacks.onBubble('Banyak inspirasi desain Jepang! 📚');
        this.render();
        break;
      case 'clinic_doctor':
        this.openModal({
          type: 'story_event',
          event: getClinicEvent(s.hasInsurance),
          translated: false,
          advanceSlotOnClose: true,
        });
        break;
      case 'clinic_bench':
        cozyAudio.playTap();
        applyStatDelta(s, { energi: 10, mental: 4 });
        saveGame(s);
        this.showToast('Duduk tenang di ruang tunggu klinik... (+10 Energi, +4 Mental)');
        this.callbacks.onBubble('Tarik napas sebentar 🪑');
        this.render();
        break;
      case 'clinic_poster':
        cozyAudio.playSuccess();
        learnVocab(s, 'kusuri');
        learnVocab(s, 'daijoubu');
        applyStatDelta(s, { bahasaXp: 8 });
        saveGame(s);
        this.showToast('Membaca poster kesehatan: 「食後に飲む薬」 & 「大丈夫ですか？」 (+8 XP Bahasa)');
        this.callbacks.onBubble('Oh, obat diminum sesudah makan! 💊');
        this.render();
        break;
      case 'station_ticket':
        if (s.hasIcCard) {
          cozyAudio.playTap();
          learnVocab(s, 'kippu');
          learnVocab(s, 'densha');
          this.showToast('Kartu IC-mu sudah aktif! Tap di gerbang stasiun jadi jauh lebih praktis.');
          this.callbacks.onBubble('Kartu IC siap dipakai! 🎫');
        } else if (s.yen < 500) {
          cozyAudio.playAwkward();
          this.showToast('Saldo kurang — butuh ¥500 untuk membuat Kartu IC Kereta.');
        } else {
          cozyAudio.playSuccess();
          s.hasIcCard = true;
          learnVocab(s, 'kippu');
          learnVocab(s, 'densha');
          applyStatDelta(s, { yen: -500, bahasaXp: 14, mental: 10 });
          addDiaryEntry(s, {
            icon: '🎫',
            title: 'Membuat Kartu IC Kereta (切符)',
            note: 'Berhasil membeli Kartu IC di Stasiun Sakura! Mobilitas di Tokyo kini jauh lebih praktis.',
          });
          saveGame(s);
          this.showToast('Berhasil membuat Kartu IC Kereta (切符 · ¥500)! (+14 XP Bahasa, +10 Mental)');
          this.callbacks.onBubble('Sekarang punya Kartu IC! 🚉');
        }
        this.render();
        break;
      case 'station_map':
        if (!s.seenEvents.includes(SIDE_STORY_EVENTS.station_tourist.id)) {
          this.openModal({
            type: 'story_event',
            event: SIDE_STORY_EVENTS.station_tourist,
            translated: false,
            advanceSlotOnClose: false,
          });
          break;
        }
        cozyAudio.playSuccess();
        learnVocab(s, 'deguchi');
        learnVocab(s, 'norikae');
        learnVocab(s, 'fumikiri');
        applyStatDelta(s, { bahasaXp: 12 });
        saveGame(s);
        this.showToast('Mempelajari peta jalur: 出口 (Keluar) · 乗り換え (Transit) · 踏切 (+12 XP Bahasa)');
        this.callbacks.onBubble('Paham peta jalur Tokyo! 🗺️');
        this.render();
        break;
      case 'station_ekiin':
        if (!s.seenEvents.includes(SIDE_STORY_EVENTS.station_tourist.id)) {
          this.openModal({
            type: 'story_event',
            event: SIDE_STORY_EVENTS.station_tourist,
            translated: false,
            advanceSlotOnClose: false,
          });
          break;
        }
        cozyAudio.playSuccess();
        learnVocab(s, 'deguchi');
        learnVocab(s, 'sumimasen');
        applyStatDelta(s, { mental: 8, bahasaXp: 8 });
        saveGame(s);
        this.showToast('Pak Ekiin tersenyum ramah: "Ikuti papan kuning 出口 kalau mau ke arah kota ya!" (+8 Mental)');
        this.callbacks.onBubble('Terima kasih, Pak Ekiin! 👮🏻');
        this.render();
        break;
      case 'cityhall_counter':
        this.openModal({ type: 'cityhall_reg', translated: false });
        break;
      case 'cityhall_info':
        cozyAudio.playSuccess();
        learnVocab(s, 'kuyakusho');
        learnVocab(s, 'gomi');
        applyStatDelta(s, { bahasaXp: 10 });
        saveGame(s);
        this.showToast('Membaca panduan warga asing Balai Kota Sakura! (+10 XP Bahasa)');
        this.callbacks.onBubble('Panduannya sangat membantu! 📖');
        this.render();
        break;
      case 'laundry_wash':
        if (s.usedLaundryToday) {
          cozyAudio.playTap();
          this.showToast('Cucian hari ini sudah wangi dan kering!');
          this.callbacks.onBubble('Baju sudah bersih wangi 🧺');
        } else if (s.yen < 300) {
          cozyAudio.playAwkward();
          this.showToast('Butuh ¥300 koin untuk mesin cuci & pengering.');
        } else {
          cozyAudio.playSuccess();
          s.usedLaundryToday = true;
          learnVocab(s, 'sentaku');
          learnVocab(s, 'kansou');
          applyStatDelta(s, { yen: -300, mental: 16, kesehatan: 10, bahasaXp: 12 });
          saveGame(s);
          this.showToast('Baju dicuci & dikeringkan hangat (洗濯 · 乾燥)! (+16 Mental, +10 Sehat, +12 XP)');
          this.callbacks.onBubble('Hangat & wangi sabun! 🧺');
        }
        this.render();
        break;
      case 'laundry_hana':
        cozyAudio.playSuccess();
        learnVocab(s, 'arigatou');
        learnVocab(s, 'tadaima');
        applyStatDelta(s, { mental: 10, bahasaXp: 10, bondKenji: 4, bondHana: 12 });
        saveGame(s);
        this.showToast('Obaachan Hana memberimu permen yuzu sambil bercerita tentang Sakura-sou! (+10 Mental, +12 Bond Hana)');
        this.callbacks.onBubble('Arigatou, Obaachan Hana! 👵🏻');
        this.render();
        break;

      // === 5 BUILDINGS WITH ICONIC SIDE STORIES ===
      case 'bookstore_browse':
        if (!s.seenEvents.includes(SIDE_STORY_EVENTS.bookstore_manga.id)) {
          this.openModal({
            type: 'story_event',
            event: SIDE_STORY_EVENTS.bookstore_manga,
            translated: false,
            advanceSlotOnClose: false,
          });
          break;
        }
        cozyAudio.playSuccess();
        learnVocab(s, 'osusume');
        applyStatDelta(s, { bahasaXp: 6, mental: 4 });
        saveGame(s);
        this.showToast('Membaca santai rak buku & manga di Toko Buku Aoyama! (+6 XP Bahasa, +4 Mental)');
        this.callbacks.onBubble('Banyak buku bagus di sini! 📚');
        this.render();
        break;
      case 'bookstore_staff':
        if (!s.seenEvents.includes(SIDE_STORY_EVENTS.bookstore_manga.id)) {
          this.openModal({
            type: 'story_event',
            event: SIDE_STORY_EVENTS.bookstore_manga,
            translated: false,
            advanceSlotOnClose: false,
          });
          break;
        }
        cozyAudio.playTap();
        this.showToast('Staf Toko Buku: "Irasshaimase! Silakan lihat-lihat buku rekomendasi (おすすめ) di rak sebelah kiri ya."');
        this.callbacks.onBubble('Arigatou gozaimasu! 📖');
        break;
      case 'bookstore_shop':
        this.openModal({ type: 'bookstore_shop' });
        break;
      case 'postoffice_counter':
        if (!s.seenEvents.includes(SIDE_STORY_EVENTS.postoffice_letter.id)) {
          this.openModal({
            type: 'story_event',
            event: SIDE_STORY_EVENTS.postoffice_letter,
            translated: false,
            advanceSlotOnClose: false,
          });
          break;
        }
        if (s.yen < 120) {
          cozyAudio.playAwkward();
          this.showToast('Saldo kurang — butuh ¥120 untuk prangko kartu pos ke Indonesia.');
        } else {
          cozyAudio.playSuccess();
          applyStatDelta(s, { yen: -120, mental: 8, bondIbu: 5 });
          saveGame(s);
          this.showToast('Petugas Pos: "Kartu posnya sudah dicap! Segera terbang ke Indonesia." (-¥120, +8 Mental)');
          this.callbacks.onBubble('Kirim kartu pos buat Ibu! 📮');
          this.render();
        }
        break;
      case 'postoffice_info':
        cozyAudio.playSuccess();
        applyStatDelta(s, { bahasaXp: 4 });
        saveGame(s);
        this.showToast('Membaca papan tarif surat & paket internasional di Kantor Pos! (+4 XP Bahasa)');
        this.callbacks.onBubble('Oh, prangko posnya murah ya 🧾');
        this.render();
        break;
      case 'ramen_order':
        this.openModal({ type: 'ramen_shop' });
        break;
      case 'ramen_rush':
        if (s.stats.energi < 15) {
          cozyAudio.playAwkward();
          this.showToast('Energi terlalu rendah (<15%) untuk baito di Kedai Ramen. Istirahat dulu ya!');
        } else {
          this.openModal(buildRamenRushState());
        }
        break;
      case 'ramen_menu':
        cozyAudio.playSuccess();
        applyStatDelta(s, { bahasaXp: 4 });
        saveGame(s);
        this.showToast('Membaca papan menu kayu: Shoyu, Miso, Tantanmen, dan Gyoza Panggang! (+4 XP Bahasa)');
        this.callbacks.onBubble('Kelihatan enak semua 🍜');
        this.render();
        break;
      case 'bakery_buy':
        this.openModal({ type: 'bakery_shop' });
        break;
      case 'bakery_staff':
        cozyAudio.playTap();
        this.showToast('Penjual Roti: "Selamat datang! Roti melonpan & karepan baru keluar dari oven."');
        this.callbacks.onBubble('Wangi banget tokonya! 🍞');
        break;
      case 'sento_bath':
        if (!s.seenEvents.includes(SIDE_STORY_EVENTS.sento_rain.id)) {
          this.openModal({
            type: 'story_event',
            event: SIDE_STORY_EVENTS.sento_rain,
            translated: false,
            advanceSlotOnClose: false,
          });
          break;
        }
        if (s.yen < 450) {
          cozyAudio.playAwkward();
          this.showToast('Saldo kurang — butuh ¥450 untuk tiket masuk Pemandian Sento.');
        } else {
          cozyAudio.playSuccess();
          applyStatDelta(s, { yen: -450, energi: 35, mental: 22, kesehatan: 14 });
          saveGame(s);
          this.showToast('Berendam air panas di Sento (銭湯) menghilangkan pegal! (+35 Energi, +22 Mental, +14 Sehat)');
          this.callbacks.onBubble('Lega banget habis berendam! ♨️');
          this.emitFloat('♨️ Segar! +35 Energi', '#3b8da8');
          this.render();
        }
        break;
      case 'sento_staff':
        if (!s.seenEvents.includes(SIDE_STORY_EVENTS.sento_rain.id)) {
          this.openModal({
            type: 'story_event',
            event: SIDE_STORY_EVENTS.sento_rain,
            translated: false,
            advanceSlotOnClose: false,
          });
          break;
        }
        cozyAudio.playTap();
        this.showToast('Penjaga Sento: "Irasshaimase! Bilas badan dulu sebelum masuk bak air panas ya."');
        this.callbacks.onBubble('Siap, terima kasih! ♨️');
        break;
      case 'office_reception': {
        if (!s.seenEvents.includes(SIDE_STORY_EVENTS.office_dimas.id)) {
          this.openModal({
            type: 'story_event',
            event: SIDE_STORY_EVENTS.office_dimas,
            translated: false,
            advanceSlotOnClose: false,
          });
          break;
        }
        const dimasBondEv = getNpcAvailableBondEvent(s, 'dimas');
        if (dimasBondEv) {
          this.openModal({
            type: 'story_event',
            event: dimasBondEv,
            translated: false,
            advanceSlotOnClose: false,
          });
          break;
        }
        cozyAudio.playSuccess();
        learnVocab(s, 'otsukaresama');
        learnVocab(s, 'keigo');
        applyStatDelta(s, { bahasaXp: 6, mental: 6, bondDimas: 8 });
        saveGame(s);
        this.showToast('Mas Dimas menyapa di lobi: "Semangat terus Ka! Jangan lupa jaga kesehatan!" (+6 XP, +8 Bond Dimas)');
        this.callbacks.onBubble('Ketemu Mas Dimas di lobi! 🇮🇩');
        this.render();
        break;
      }
      case 'office_lounge':
        if (s.yen < 220) {
          cozyAudio.playAwkward();
          this.showToast('Saldo kurang — butuh ¥220 untuk kopi dingin dari mesin lounge perkantoran.');
        } else {
          cozyAudio.playSuccess();
          applyStatDelta(s, { yen: -220, energi: 18, mental: 10 });
          saveGame(s);
          this.showToast('Menikmati kopi dingin di lounge lantai 1 sambil mengamati karyawan Tokyo! (+18 Energi, +10 Mental)');
          this.callbacks.onBubble('Suasana kerja profesional ☕🏢');
          this.render();
        }
        break;
      case 'office_board':
        cozyAudio.playSuccess();
        learnVocab(s, 'shikyuu');
        learnVocab(s, 'otsukaresama');
        applyStatDelta(s, { bahasaXp: 10, mental: 4 });
        saveGame(s);
        this.showToast('Membaca papan etika bisnis Jepang (敬語 & salam Otsukaresama desu) di lobi! (+10 XP Bahasa)');
        this.callbacks.onBubble('Ilmu etika kantor Jepang! 📋');
        this.render();
        break;
      case 'clothing_shop':
        this.openModal({ type: 'clothing_shop' });
        break;
      case 'clothing_mirror': {
        if (!s.seenEvents.includes(SIDE_STORY_EVENTS.boutique_rina.id)) {
          this.openModal({
            type: 'story_event',
            event: SIDE_STORY_EVENTS.boutique_rina,
            translated: false,
            advanceSlotOnClose: false,
          });
          break;
        }
        const rinaBondEv = getNpcAvailableBondEvent(s, 'rina');
        if (rinaBondEv) {
          this.openModal({
            type: 'story_event',
            event: rinaBondEv,
            translated: false,
            advanceSlotOnClose: false,
          });
          break;
        }
        cozyAudio.playSuccess();
        learnVocab(s, 'tameguchi');
        applyStatDelta(s, { mental: 6, bahasaXp: 5, bondRina: 8 });
        saveGame(s);
        this.showToast('Rina tersenyum di dekat cermin: "Gaya bajumu makin kece, Raka!" (+6 Mental, +8 Bond Rina)');
        this.callbacks.onBubble('Ngobrol gaya bareng Rina! 🎨');
        this.render();
        break;
      }
      case 'furniture_shop':
        this.openModal({ type: 'furniture_shop' });
        break;
      case 'furniture_browse':
        cozyAudio.playSuccess();
        learnVocab(s, 'wafuu');
        learnVocab(s, 'shinpuru');
        applyStatDelta(s, { mental: 5, bahasaXp: 6 });
        saveGame(s);
        this.showToast('Melihat inspirasi desain interior Jepang (和風 · シンプル) di Showroom 3 Lantai! (+6 XP, +5 Mental)');
        this.callbacks.onBubble('Interior Jepang hangat banget! 🛋️');
        this.render();
        break;
      case 'supermarket_shop':
        this.openModal({ type: 'supermarket_shop' });
        break;
      case 'supermarket_hyakkin':
        if (!s.seenEvents.includes(SIDE_STORY_EVENTS.supermarket_obaa.id)) {
          this.openModal({
            type: 'story_event',
            event: SIDE_STORY_EVENTS.supermarket_obaa,
            translated: false,
            advanceSlotOnClose: false,
          });
          break;
        }
        cozyAudio.playSuccess();
        learnVocab(s, 'yasai');
        applyStatDelta(s, { bahasaXp: 5, mental: 4 });
        saveGame(s);
        this.showToast('Pojok 100 Yen (百均): surganya perantau cari alat makan, sabun & buku latihan murah! (+5 XP, +4 Mental)');
        this.callbacks.onBubble('Serba 100 Yen hemat banget! 🏷️');
        this.render();
        break;
      case 'electronics_shop':
        this.openModal({ type: 'electronics_shop' });
        break;
      case 'electronics_demo':
        cozyAudio.playSuccess();
        learnVocab(s, 'osusume');
        applyStatDelta(s, { bahasaXp: 6, mental: 5 });
        saveGame(s);
        this.showToast('Mencoba demo headphone peredam bising & kamera retro di Toko Elektronik Sakura! (+6 XP, +5 Mental)');
        this.callbacks.onBubble('Suaranya jernih banget! 🎧');
        this.render();
        break;
      case 'bikeshop_shop':
        this.openModal({ type: 'bikeshop_shop' });
        break;
      case 'bikeshop_gear':
        cozyAudio.playSuccess();
        learnVocab(s, 'sumimasen');
        applyStatDelta(s, { bahasaXp: 5, mental: 4 });
        saveGame(s);
        this.showToast('Montir Sepeda: "Sepeda Mamachari bikin keliling 3 blok kota 45% lebih cepat — payung bening juga wajib saat hujan!" (+5 XP)');
        this.callbacks.onBubble('Tips bersepeda di Tokyo! 🚲');
        this.render();
        break;
    }
  }

  private startCashierTimer(): void {
    this.stopCashierTimer();
    this.cashierInterval = window.setInterval(() => {
      if (this.activeModal?.type !== 'konbini_cashier' || this.activeModal.result) {
        this.stopCashierTimer();
        return;
      }
      this.activeModal.timeLeft = Math.max(0, this.activeModal.timeLeft - 0.5);
      // Smoothly update badge & progress bar in place without disrupting clicks
      const badge = this.root.querySelector<HTMLElement>('.queue-badge');
      const fill = this.root.querySelector<HTMLElement>('.parchment-modal .progress-bar-fill');
      const pct = Math.round((this.activeModal.timeLeft / 15) * 100);
      if (fill) {
        fill.style.width = `${pct}%`;
        fill.classList.toggle('bar-urgent', this.activeModal.timeLeft <= 5);
      }
      if (badge) {
        badge.classList.toggle('urgent', this.activeModal.timeLeft <= 5);
        badge.textContent =
          this.activeModal.timeLeft <= 0
            ? '⏱️ Antrean: Menunggu...'
            : `⏱️ Antrean: ${Math.ceil(this.activeModal.timeLeft)}d`;
      }

      if (this.activeModal.timeLeft <= 0 && !this.activeModal.timedOut) {
        this.activeModal.timedOut = true;
        cozyAudio.playAwkward();
        applyStatDelta(this.state, { mental: -4 });
        saveGame(this.state);
        this.stopCashierTimer();
        this.showToast('Antrean di belakang mulai berdehem... (-4 Mental). Tarik napas & pilih jawaban!');
      }
    }, 500);
  }

  private stopCashierTimer(): void {
    if (this.cashierInterval !== null) {
      window.clearInterval(this.cashierInterval);
      this.cashierInterval = null;
    }
  }

  private startRamenTimer(): void {
    this.stopRamenTimer();
    this.ramenInterval = window.setInterval(() => {
      if (this.activeModal?.type !== 'ramen_rush' || this.activeModal.finished) {
        this.stopRamenTimer();
        return;
      }
      // Pause timer during guided 1st customer so the player never panics!
      if (this.activeModal.servedCount === 0) return;

      this.activeModal.timeLeft = Math.max(0, this.activeModal.timeLeft - 0.5);
      const badge = this.root.querySelector<HTMLElement>('.queue-badge');
      const fill = this.root.querySelector<HTMLElement>('.parchment-modal .progress-bar-fill');
      const pct = Math.round((this.activeModal.timeLeft / 45) * 100);
      if (fill) {
        fill.style.width = `${pct}%`;
        fill.classList.toggle('bar-urgent', this.activeModal.timeLeft <= 10);
      }
      if (badge) {
        badge.classList.toggle('urgent', this.activeModal.timeLeft <= 10);
        badge.textContent = `⏱️ ${Math.ceil(this.activeModal.timeLeft)} dtk`;
      }
      if (this.activeModal.timeLeft <= 0) {
        this.finalizeRamenRush();
      }
    }, 500);
  }

  private stopRamenTimer(): void {
    if (this.ramenInterval !== null) {
      window.clearInterval(this.ramenInterval);
      this.ramenInterval = null;
    }
  }

  private finalizeRamenRush(): void {
    if (this.activeModal?.type !== 'ramen_rush' || this.activeModal.finished) return;
    this.stopRamenTimer();
    const s = this.state;
    const served = this.activeModal.servedCount;
    const baseYen = 900 + (s.lifeGoal === 'mandiri' ? 250 : 0);
    const bowlYen = served * 260;
    const tipYen = this.activeModal.tipYen;
    const totalYen = baseYen + bowlYen + tipYen;
    const xp = 8 + Math.min(14, served * 3);
    const mental = served >= 3 ? 6 : 3;
    const stampInfo = advanceStampCard(s);

    learnVocab(s, 'otsukaresama');
    learnVocab(s, 'tamago');
    applyStatDelta(s, {
      yen: totalYen,
      bahasaXp: xp,
      energi: -16,
      lapar: -10,
      mental,
    });
    const summary =
      served >= 4
        ? 'Luar biasa cekatan! Para pelanggan Kedai Ramen Sakura memuji kecepatanmu menyajikan kuah hangat!'
        : served >= 2
          ? 'Kerja bagus! Koki Ramen senang ada bantuan saat jam makan ramai — lain kali mampir bantu lagi ya!'
          : 'Terima kasih sudah membantu di dapur! Meski santai, kamu tetap dapat upah pokok dan ilmu istilah ramen Jepang.';
    this.activeModal.finished = {
      baseYen,
      bowlYen,
      tipYen,
      totalYen,
      xp,
      mental,
      stampInfo,
      summary,
    };
    cozyAudio.playSuccess();
    saveGame(s);
    this.render();
  }

  public showToast(text: string): void {
    this.toastText = text;
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastText = null;
      this.render();
    }, 3000);
    this.render();
  }

  private checkAndTriggerMorningEvent(): void {
    const ev = getPendingMorningEvent(this.state);
    if (ev && !this.state.endingReached) {
      this.openModal({
        type: 'story_event',
        event: ev,
        translated: false,
        advanceSlotOnClose: false,
      });
    }
  }

  public render(): void {
    const s = this.state;
    let html = '';

    if (this.toastText) {
      html += `<div class="toast">${this.toastText}</div>`;
    }

    if (s.screen === 'title') {
      html += this.renderTitleScreen();
    } else if (s.screen === 'intro') {
      html += this.renderIntroScreen();
    } else if (s.screen === 'path_select') {
      html += this.renderHUD() + this.renderPathSelectModal();
    } else {
      html += this.renderHUD();
      if (s.endingReached) {
        html += this.renderEndingModal();
      } else if (this.activeModal) {
        html += this.renderActiveModal();
      }
    }

    this.root.innerHTML = html;
    this.bindEvents();
  }

  private renderTitleScreen(): string {
    const hasSave = loadGame() !== null;
    return `
      <div class="title-overlay title-illustrated">
        <img class="title-bg-art" src="${GAME_ART.titleHero}" alt="Raka di balkon apartemen Jepang saat senja bersama kucing oren" />
        <div class="title-scrim"></div>

        <button class="cat-hotspot" data-action="pet-cat" aria-label="Elus kucing oren di pagar balkon" title="Elus si kucing oren 🐾"></button>

        <div class="title-top">
          <div class="badge-proto">v0.19 · Ringan, Taktil & Bikin Betah — 44 Cerita, 13 Bond NPC, 10 Prestasi & 90 Kosakata</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-sm" data-action="toggle-bgm">${this.state.bgmEnabled ? '🎵 BGM: Hidup' : '🎵 BGM: Mati'}</button>
            <button class="btn btn-sm" data-action="toggle-sound">${this.state.soundEnabled ? '🔊 SFX: Hidup' : '🔇 SFX: Mati'}</button>
          </div>
        </div>

        <div class="title-hero">
          <span class="title-jp-stamp">日本での第一歩 · MERANTAU SIMULATOR</span>
          <h1>Merantau: Hari Pertama di Jepang</h1>
          <p>
            Simulasi kehidupan perantau dengan bahasa lokal dari nol. Pilih rute <strong>Pekerja</strong> atau
            <strong>Freelance</strong> + <strong>Impian Rantau</strong>, jalani <strong>44 event cerita</strong> bersama <strong>6 NPC berelasi</strong>, mainkan <strong>minigame taktil</strong>, jelajahi <strong>19 gedung kota</strong>, dan kuasai <strong>90 kosakata Jepang nyata</strong>.
          </p>
          <div class="title-actions">
            <button class="btn btn-primary" data-action="start-new">▶ Mulai Baru</button>
            ${hasSave ? `<button class="btn btn-sage" data-action="continue-save">📂 Lanjutkan</button>` : ''}
            <button class="btn" data-action="open-import-title">🔑 Punya Kode?</button>
          </div>
        </div>

        <div class="title-footer-note">
          Kontrol: Ketuk lantai untuk berjalan · WASD + E di komputer · Coba sentuh kucing di pagar balkon 🐾
        </div>
      </div>
      ${this.activeModal?.type === 'code_import' ? this.renderCodeImportModal() : ''}
    `;
  }

  private renderIntroScreen(): string {
    const slide = INTRO_SLIDES[this.state.introSlide] || INTRO_SLIDES[0];
    const artSrc = GAME_ART.intro[slide.scene];
    const isLast = this.state.introSlide >= INTRO_SLIDES.length - 1;
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal intro-card">
          <div class="modal-header">
            <div>
              <h2>${slide.title}</h2>
              <p class="modal-subtitle">Prolog · ${this.state.introSlide + 1} / ${INTRO_SLIDES.length}</p>
            </div>
            <button class="btn btn-sm" data-action="skip-intro">Langsung main ⏭</button>
          </div>

          <div class="intro-art-frame">
            <img class="intro-art-img" src="${artSrc}" alt="${slide.title}" />
            <div class="intro-jp-whisper">${slide.jpWhisper}</div>
          </div>

          <p style="font-size:15px;line-height:1.6;margin:0 0 8px;">${slide.caption}</p>

          <div class="modal-footer">
            <span style="font-size:12.5px;color:var(--ink-soft);">Episode 1: Bahasa Jepang</span>
            <button class="btn btn-primary" data-action="next-intro">${isLast ? 'Masuk ke Kamar →' : 'Lanjut →'}</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderPathSelectModal(): string {
    const sel = this.selectedPathDraft === 'belum_pilih' ? 'pekerja' : this.selectedPathDraft;
    const goal = this.selectedGoalDraft;
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:650px;">
          <div class="modal-header">
            <div>
              <h2>Mulai Kehidupan ${this.state.playerName} di Tokyo 🇯🇵</h2>
              <p class="modal-subtitle">Pilih gaya awalmu — tenang, kamu <strong>bebas eksplorasi</strong> dan bisa mengganti jalur kapan saja!</p>
            </div>
          </div>

          <h3 style="margin:0 0 8px;font-size:14px;">1. Gaya Kerja Awal</h3>
          <div class="cards-grid-2">
            <button class="choice-card ${sel === 'pekerja' ? 'selected' : ''}" data-action="pick-path" data-path="pekerja" style="padding:12px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:24px;">📦</span>
                <span class="choice-tag" style="margin:0;">Gaji Stabil · Mudah</span>
              </div>
              <h3 style="margin:6px 0 4px;">Jalur Pekerja (Shift Gudang)</h3>
              <p style="font-size:12.5px;margin:0;">Sortir paket bersama <strong>Senpai Sato</strong> — ritme jelas & cocok buat pemula.</p>
            </button>

            <button class="choice-card ${sel === 'freelance' ? 'selected' : ''}" data-action="pick-path" data-path="freelance" style="padding:12px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:24px;">💻</span>
                <span class="choice-tag" style="margin:0;">Fleksibel · Bayaran Tinggi</span>
              </div>
              <h3 style="margin:6px 0 4px;">Jalur Freelance (Kreatif)</h3>
              <p style="font-size:12.5px;margin:0;">Kerjakan brief desain di kafe <strong>Ibu Tanaka</strong> dengan jam super santai.</p>
            </button>
          </div>

          <h3 style="margin:14px 0 8px;font-size:14px;">2. Fokus Impian Rantau (夢 · Bonus Pasif Aktif)</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:9px;">
            ${LIFE_GOAL_DEFS.map(
              (g) => `
              <button class="choice-card ${goal === g.id ? 'selected' : ''}" data-action="pick-goal" data-goal="${g.id}" style="padding:10px;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span style="font-size:20px;">${g.icon}</span>
                  <span style="font-size:10.5px;font-weight:800;color:var(--teal);">${g.jpStamp}</span>
                </div>
                <h3 style="font-size:13.5px;margin:4px 0 3px;">${g.title}</h3>
                <div class="choice-tag" style="font-size:11px;margin:0;">✨ ${g.perkText}</div>
              </button>
            `
            ).join('')}
          </div>

          <div class="modal-footer">
            <span style="font-size:12px;color:var(--ink-soft);">💡 Di dalam game ada <strong>Kompas Saran</strong> opsional supaya kamu tak pernah bingung!</span>
            <button class="btn btn-primary" data-action="confirm-path">
              Mulai Hari Pertama →
            </button>
          </div>
        </div>
      </div>
    `;
  }

  private getLandmarkStoryAlertCount(): number {
    const s = this.state;
    let count = getAvailableBondEvents(s).length;
    if (getPendingCareerStoryEvent(s)) count += 1;
    Object.values(SIDE_STORY_EVENTS).forEach((ev) => {
      if (!s.seenEvents.includes(ev.id)) count += 1;
    });
    return count;
  }

  private getTodayNotepadTasks(): { icon: string; text: string; target: string }[] {
    const s = this.state;
    const tasks: { icon: string; text: string; target: string }[] = [];
    const careerEv = getPendingCareerStoryEvent(s);
    if (careerEv) {
      tasks.push({
        icon: '❗',
        text: s.path === 'freelance' ? 'Cerita Freelance: Kafe' : 'Cerita Pekerja: Gudang',
        target: `career:${careerEv.id}`,
      });
    }
    const readyBonds = getAvailableBondEvents(s);
    if (readyBonds.length > 0) {
      const bEv = readyBonds[0];
      const npcShort: Record<string, string> = {
        kenji: 'Kenji',
        dimas: 'Mas Dimas',
        rina: 'Rina',
        hana: 'Obaachan Hana',
        mentor: s.path === 'freelance' ? 'Ibu Tanaka' : 'Senpai Sato',
        ibu: 'Ibu',
      };
      tasks.push({
        icon: '❗',
        text: `Cerita Relasi: ${npcShort[bEv.bondNpc ?? ''] ?? 'NPC'} Lv.${bEv.bondTier ?? 2}`,
        target: `bond:${bEv.id}`,
      });
    }

    const hira = getStageLessonStats(s, 'hiragana');
    const kata = getStageLessonStats(s, 'katakana');
    const kanji = getStageLessonStats(s, 'kanji');
    const needReview = getNeedsReviewVocabIds(s).length;

    // Progressive Script Learning Track (Hiragana -> Katakana -> Kanji)
    if (!hira.completed) {
      tasks.push({
        icon: 'あ',
        text: `Belajar Hiragana (${hira.done}/${hira.total})`,
        target: 'open_script_track',
      });
    } else if (!kata.completed) {
      tasks.push({
        icon: 'ア',
        text: `Belajar Katakana (${kata.done}/${kata.total})`,
        target: 'open_script_track',
      });
    } else if (!kanji.completed) {
      tasks.push({
        icon: '漢',
        text: `Belajar Kanji Dasar (${kanji.done}/${kanji.total})`,
        target: 'open_script_track',
      });
    } else if (needReview > 0) {
      tasks.push({
        icon: '🃏',
        text: `Review Flashcard (${needReview} kata)`,
        target: 'open_flashcard_recent',
      });
    }

    if (!s.workedToday) {
      tasks.push({
        icon: s.path === 'pekerja' ? '📦' : '💻',
        text: s.path === 'pekerja' ? 'Shift Gudang Sato' : 'Brief Freelance Kafe',
        target: s.path === 'pekerja' ? 'town_warehouse' : 'town_cafe',
      });
    }
    if (s.stats.lapar <= 50) {
      tasks.push({ icon: '🍜', text: 'Makan Ramen / Beli Bekal', target: 'town_ramen' });
    }
    if (!s.registeredAddress) {
      tasks.push({ icon: '🏛️', text: 'Daftar Domisili Balai Kota', target: 'town_cityhall' });
    }
    if (s.catsFound.length < 4) {
      tasks.push({ icon: '🐾', text: `Temui Kucing (${s.catsFound.length}/4)`, target: 'open_cats' });
    }
    if (tasks.length < 3) {
      tasks.push({ icon: '🔥', text: 'Baito Jam Ramai Ramen', target: 'town_ramen' });
    }
    return tasks.slice(0, 3);
  }

  private getGentleCompass(): {
    icon: string;
    tag: string;
    text: string;
    ctaLabel: string;
    target: string;
  } {
    const s = this.state;
    const hira = getStageLessonStats(s, 'hiragana');
    const kata = getStageLessonStats(s, 'katakana');
    const readyBonds = getAvailableBondEvents(s);
    const workTarget = s.path === 'freelance' ? 'town_cafe' : 'town_warehouse';
    const workLabel = s.path === 'freelance' ? 'Kafe Ibu Tanaka' : 'Gudang Senpai Sato';

    // 1. Urgent comfort needs (gentle, never punishing)
    if (s.stats.energi <= 26) {
      return {
        icon: '🛏️',
        tag: 'Istirahat',
        text: `Energi tinggal ${s.stats.energi}% — yuk pulang rebahan di Futon biar segar lagi!`,
        ctaLabel: '🏠 Pulang Tidur',
        target: 'room_futon',
      };
    }
    if (s.stats.lapar <= 36) {
      const hasFood = s.inventory.some((i) => i.qty > 0);
      return hasFood
        ? {
            icon: '🍙',
            tag: 'Makan',
            text: 'Perut mulai lapar — kamu punya stok makanan di dapur kamar!',
            ctaLabel: '🍚 Buka Dapur',
            target: 'room_kitchen',
          }
        : {
            icon: '🏪',
            tag: 'Makan',
            text: 'Perut mulai lapar — mampir ke Konbini beli bekal hemat yuk!',
            ctaLabel: '🏪 Ke Konbini',
            target: 'town_konbini',
          };
    }

    // 2. Super gentle Day-1 opening (first Hiragana lesson -> step outside into town)
    if (s.day === 1 && hira.done === 0) {
      return {
        icon: 'あ',
        tag: 'Langkah 1',
        text: 'Baru tiba di Tokyo! Coba 1 pelajaran Hiragana singkat dulu (1 menit) atau langsung keluar jalan-jalan.',
        ctaLabel: '▶ Mulai Hiragana',
        target: 'open_script_track',
      };
    }
    if (s.day === 1 && s.location === 'room' && !s.workedToday && hira.done >= 1) {
      return {
        icon: '🚪',
        tag: 'Langkah 2',
        text: 'Keren! Sekarang yuk keluar kamar melihat Lingkungan Sakura atau mampir kerja pertama.',
        ctaLabel: '🚪 Keluar ke Kota',
        target: 'walk_door',
      };
    }

    // 3. Ready NPC Bond Story
    if (readyBonds.length > 0) {
      const bEv = readyBonds[0];
      return {
        icon: '❗',
        tag: 'Cerita Spesial',
        text: `Ada cerita relasi baru terbuka: ${bEv.title.replace(/^Cerita Relasi /, '')}!`,
        ctaLabel: '▶ Buka Cerita',
        target: `bond:${bEv.id}`,
      };
    }

    // 4. Night rhythm: discount hunting or sleep to next day
    if (s.timeBlock === 'malam') {
      return {
        icon: '🌙',
        tag: 'Ritme Malam',
        text: 'Malam di Sakura! Diskon Konbini 割引 -30% sedang aktif, atau pulang tidur untuk lanjut ke Hari besok.',
        ctaLabel: '🛏️ Pulang Tidur',
        target: 'room_futon',
      };
    }

    // 5. Daily work suggestion (gentle income safety for rent)
    if (!s.workedToday) {
      return {
        icon: s.path === 'freelance' ? '💻' : '📦',
        tag: 'Ritme Hari',
        text: `Belum kerja hari ini — mampir ke ${workLabel} biar sewa 家賃 Hari ${s.rentDueDay} aman!`,
        ctaLabel: '▶ Antar Kerja',
        target: workTarget,
      };
    }

    // 6. Optional civic milestone or next script step
    if (!s.registeredAddress) {
      return {
        icon: '🏛️',
        tag: 'Saran Warga',
        text: 'Sudah kerja! Sempatkan daftar Domisili (住民票) di Balai Kota buat tunjangan +¥2.000 & diskon klinik.',
        ctaLabel: '🏛️ Ke Balai Kota',
        target: 'town_cityhall',
      };
    }
    if (!hira.completed || !kata.completed) {
      const stageName = !hira.completed ? 'Hiragana' : 'Katakana';
      return {
        icon: !hira.completed ? 'あ' : 'ア',
        tag: 'Belajar Santai',
        text: `Waktu luang! Lanjut 1 pelajaran ${stageName} atau bebas jalan-jalan & kenalan dengan warga.`,
        ctaLabel: `▶ Lanjut ${stageName}`,
        target: 'open_script_track',
      };
    }

    return {
      icon: '🌸',
      tag: 'Waktu Bebas',
      text: 'Semua urusan utama aman! Bebas jelajah 19 gedung, belanja, elus kucing, atau review Flashcard.',
      ctaLabel: '🗺️ Rekomendasi Peta',
      target: 'open_map',
    };
  }

  private renderHUD(): string {
    const s = this.state;
    const langInfo = getLanguageLevel(s.stats.bahasaXp);
    const dayName = DAY_NAMES[(s.day - 1) % 7];
    const tInfo = TIME_LABELS[s.timeBlock];
    const weatherIcon = s.weather === 'hujan' ? '🌧️' : tInfo.icon;
    const unreadCount = s.messages.filter((m) => m.unread).length;
    const notepadTasks = this.getTodayNotepadTasks();
    const compass = this.getGentleCompass();

    const gauges = [
      { icon: HUD_SVG.hunger, label: 'Lapar', val: s.stats.lapar, color: '#e59a3c' },
      { icon: HUD_SVG.energy, label: 'Energi', val: s.stats.energi, color: '#f0c43c' },
      { icon: HUD_SVG.mental, label: 'Mental', val: s.stats.mental, color: '#5fa378' },
      { icon: HUD_SVG.health, label: 'Sehat', val: s.stats.kesehatan, color: '#d86655' },
      { icon: HUD_SVG.language, label: 'Bahasa', val: langInfo.progressPct, color: '#3b8da8' },
    ];

    const isTown = s.location === 'town';
    const isBuilding = s.location in BUILDING_INTERIORS;
    const buildingDef = isBuilding ? BUILDING_INTERIORS[s.location as BuildingInteriorId] : null;
    const hudPlaceTag = isTown
      ? 'KOTA TOKYO'
      : buildingDef
        ? buildingDef.hudTag
        : s.weather === 'hujan'
          ? 'HUJAN'
          : 'KAMAR 1K';

    // Gentle Progressive Disclosure: Minute-1 on Day 1 inside room stays calm & uncluttered
    // Notepad, Jurnal & Peta smoothly reveal once the player completes 1 lesson OR steps outside!
    const isDay1Opening =
      s.day === 1 &&
      s.location === 'room' &&
      s.scriptProgress.hiraganaLessonsDone.length === 0 &&
      s.learnedVocab.length <= 4 &&
      !s.workedToday;
    const readyBondCount = getAvailableBondEvents(s).length;

    return `
      <div class="hud-top">
        <div class="hud-left">
          <div class="polaroid" title="${s.playerName} — Hari ${s.day}">
            <div class="polaroid-art">
              <img class="polaroid-img" src="${GAME_ART.portraitRaka}" alt="Potret ${s.playerName}" />
            </div>
            <div class="polaroid-day">Hari ${s.day}</div>
          </div>

          <div class="hud-status-stack">
            <div class="hud-money-row">
              <div class="yen-pill">${HUD_SVG.yen} ¥${s.yen.toLocaleString('id-ID')}</div>
              <button class="lang-pill" data-action="open-vocab" title="Buka Kurikulum Aksara & Flashcard">
                🇯🇵 Lv.${langInfo.level} · ${s.learnedVocab.length}/${JP_VOCAB_LIST.length} kata
              </button>
            </div>
            <div class="stat-tray">
              ${gauges
                .map(
                  (g) => `
                  <div class="stat-gauge" title="${g.label}: ${g.val}%" style="background: conic-gradient(${g.color} ${g.val * 3.6}deg, #efe0c8 0deg);">
                    <div class="stat-gauge-inner">${g.icon}</div>
                  </div>
                `
                )
                .join('')}
            </div>
          </div>
        </div>

        <div class="hud-right" style="align-items:flex-start;">
          <button class="btn btn-icon" data-action="open-flow-guide" title="Panduan Alur & Ritme Santai">🧭</button>
          <button class="btn btn-icon" data-action="toggle-bgm" title="${s.bgmEnabled ? 'Matikan Musik Cozy' : 'Nyalakan Musik Cozy'}">${s.bgmEnabled ? '🎵' : '🎶'}</button>
          <button class="btn btn-icon" data-action="toggle-sound" title="Suara SFX">${s.soundEnabled ? '🔊' : '🔇'}</button>
          <div style="display:flex;flex-direction:column;align-items:flex-end;">
            <div class="calendar-card">
              <div class="calendar-top">
                <span>${dayName}</span>
                <span>${hudPlaceTag}</span>
              </div>
              <div class="calendar-body">
                <span>${weatherIcon} ${tInfo.label}</span>
                <span>${tInfo.clock}</span>
              </div>
            </div>
            ${
              s.screen === 'playing' && !isDay1Opening
                ? `<div class="notepad-card">
                    <div class="notepad-head-row">
                      <button class="notepad-head" data-action="toggle-notepad" style="flex:1;">
                        <span>📝 Hari ini ${s.workedToday ? '· ✓ Kerja' : ''}</span>
                        <span>${this.notepadCollapsed ? '▸' : '▾'}</span>
                      </button>
                    </div>
                    ${
                      this.notepadCollapsed
                        ? ''
                        : `<div class="notepad-list">
                            ${notepadTasks
                              .map(
                                (t) => `
                                <button class="notepad-item" data-action="notepad-task" data-target="${t.target}">
                                  <span>${t.icon}</span>
                                  <span>${t.text}</span>
                                </button>
                              `
                              )
                              .join('')}
                          </div>`
                    }
                  </div>`
                : ''
            }
          </div>
        </div>
      </div>

      ${
        this.monologueText && !this.activeModal && !s.endingReached
          ? `<button class="monologue-pill" data-action="dismiss-monologue" title="Ketuk untuk tutup">💭 ${this.monologueText}</button>`
          : ''
      }

      <div class="hud-bottom">
        ${
          this.compassMinimized
            ? `<button class="btn btn-sm compass-mini-pill" data-action="toggle-compass" title="Tampilkan Kompas Saran Langkah">
                🧭 Saran: ${compass.tag} ▸
              </button>`
            : `<div class="compass-card">
                <span class="compass-tag">${compass.icon} ${compass.tag}</span>
                <span class="compass-text">${compass.text}</span>
                <button class="btn btn-sm btn-primary compass-action-btn" data-action="compass-go" data-target="${compass.target}">
                  ${compass.ctaLabel}
                </button>
                <button class="compass-min-btn" data-action="toggle-compass" title="Sembunyikan saran (Mode Bebas Penuh)" aria-label="Sembunyikan Kompas">−</button>
              </div>`
        }

        <div class="dock-actions">
          <button class="btn btn-sm" data-action="open-phone">
            📱 Ponsel ${unreadCount > 0 ? `<span class="unread-dot">${unreadCount}</span>` : ''}
          </button>
          <button class="btn btn-sm" data-action="open-vocab">📖 Belajar</button>
          ${
            !isDay1Opening
              ? `
                <button class="btn btn-sm" data-action="open-diary">
                  📔 Jurnal ${readyBondCount > 0 ? `<span class="unread-dot" style="background:#ffbe3b;color:#5c190c;">!</span>` : ''}
                </button>
                <button class="btn btn-sm" data-action="open-town-map">
                  🗺️ Peta ${this.getLandmarkStoryAlertCount() > 0 ? `<span class="unread-dot" style="background:#ffbe3b;color:#5c190c;">!</span>` : ''}
                </button>
              `
              : ''
          }
          ${
            isTown
              ? `<button class="btn btn-sm btn-primary" data-action="go-home">🏠 Masuk Kamar</button>`
              : isBuilding
                ? `<button class="btn btn-sm btn-primary" data-action="walk-exit">🚪 Keluar ke Kota</button>`
                : `<button class="btn btn-sm btn-primary" data-action="walk-door">🚪 Keluar ke Kota</button>`
          }
        </div>
      </div>
    `;
  }

  private renderActiveModal(): string {
    const m = this.activeModal;
    if (!m) return '';
    const html = this.renderActiveModalContent(m);
    if (
      this.currentInteractionSpots.length > 0 &&
      m.type !== 'story_event' &&
      m.type !== 'event_notice'
    ) {
      const strip = renderInteractionVocabStripHTML(this.currentInteractionSpots);
      if (html.includes('<div class="modal-footer">')) {
        return html.replace('<div class="modal-footer">', `${strip}\n          <div class="modal-footer">`);
      }
      return html.replace(/<\/div>\s*<\/div>\s*$/, `${strip}\n        </div>\n      </div>`);
    }
    return html;
  }

  private renderActiveModalContent(m: NonNullable<ActiveModal>): string {
    switch (m.type) {
      case 'futon':
        return this.renderFutonModal();
      case 'desk':
        return this.renderDeskModal();
      case 'kitchen':
        return this.renderKitchenModal();
      case 'board':
        return this.renderBoardModal();
      case 'door':
        return this.renderDoorModal();
      case 'town_map':
        return this.renderTownMapModal();
      case 'vending':
        return this.renderVendingModal(m.translated);
      case 'signpost':
        return this.renderSignpostModal(m.translated);
      case 'cityhall_reg':
        return this.renderCityHallModal(m.translated);
      case 'place_visit':
        return this.renderPlaceVisitModal(m.place);
      case 'phone':
        return this.renderPhoneModal();
      case 'vocab':
        return this.renderVocabModal();
      case 'diary':
        return this.renderDiaryModal();
      case 'flow_guide':
        return this.renderFlowGuideModal();
      case 'code_import':
        return this.renderCodeImportModal();
      case 'konbini_shop':
        return this.renderKonbiniShopModal(m.translated);
      case 'clothing_shop':
        return this.renderClothingShopModal();
      case 'furniture_shop':
        return this.renderFurnitureShopModal();
      case 'supermarket_shop':
        return this.renderSupermarketModal();
      case 'electronics_shop':
        return this.renderGadgetShopModal('electronics');
      case 'bikeshop_shop':
        return this.renderGadgetShopModal('bikeshop');
      case 'bakery_shop':
        return this.renderInstantMenuShopModal('bakery');
      case 'ramen_shop':
        return this.renderInstantMenuShopModal('ramen');
      case 'bookstore_shop':
        return this.renderInstantMenuShopModal('bookstore');
      case 'konbini_cashier':
        return renderKonbiniCashierHTML(this.state, m);
      case 'parcel_sort':
        return renderParcelSortHTML(this.state, m);
      case 'freelance_builder':
        return renderFreelanceBuilderHTML(this.state, m);
      case 'flashcard_quiz':
        return renderFlashcardQuizHTML(m);
      case 'flashcard_review':
        return renderFlashcardReviewHTML(this.state, m);
      case 'script_lesson':
        return renderScriptLessonHTML(this.state, m);
      case 'ramen_rush':
        return renderRamenRushHTML(this.state, m);
      case 'color_mix':
        return renderColorMixHTML(this.state, m);
      case 'story_event':
        return renderStoryEventHTML(this.state, m);
      case 'event_notice':
        return `
          <div class="modal-backdrop">
            <div class="parchment-modal" style="max-width:520px;">
              <div class="modal-header">
                <h2>${m.icon} ${m.title}</h2>
                <button class="btn btn-sm" data-action="close-notice">✕</button>
              </div>
              <p style="font-size:15px;line-height:1.6;">${m.body}</p>
              ${m.vocabSpots && m.vocabSpots.length > 0 ? renderInteractionVocabStripHTML(m.vocabSpots, '2 Kata Baru / Aktif di Interaksi Ini') : ''}
              <div class="modal-footer">
                ${
                  m.vocabSpots && m.vocabSpots.length > 0
                    ? `<button class="btn btn-sm btn-sage" data-action="open-flashcard-review" data-vocab-ids="${m.vocabSpots.map((s) => s.entry.id).join(',')}">🃏 Review Flashcard</button>`
                    : '<span></span>'
                }
                <button class="btn btn-primary" data-action="close-notice">Mengerti</button>
              </div>
            </div>
          </div>
        `;
    }
  }

  private renderFutonModal(): string {
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:480px;">
          <div class="modal-header">
            <div>
              <h2>🛏️ Futon Tidur</h2>
              <p class="modal-subtitle">Energi saat ini: ${this.state.stats.energi}% · Waktu: ${TIME_LABELS[this.state.timeBlock].label}</p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>
          <p style="font-size:14px;line-height:1.55;">
            Tidur sampai besok pagi akan memulihkan <strong>+70 Energi</strong>, menjaga kesehatan, dan memicu hari baru beserta cerita berikutnya.
          </p>
          <div class="option-list">
            <button class="btn btn-primary option-btn" data-action="sleep-next-day">🌙 Tidur sampai Besok Pagi (Hari ${this.state.day + 1})</button>
            <button class="btn option-btn" data-action="power-nap">😴 Rebahan Sebentar (+25 Energi, maju 1 blok waktu)</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderDeskModal(): string {
    const lang = getLanguageLevel(this.state.stats.bahasaXp);
    const hasPoster = this.state.decorUnlocked.includes('poster');
    const rank = getCareerRankInfo(this.state.path, this.state.workCount);
    const hira = getStageLessonStats(this.state, 'hiragana');
    const kata = getStageLessonStats(this.state, 'katakana');
    const kanji = getStageLessonStats(this.state, 'kanji');
    const stageSummary = !hira.completed
      ? `Tahap 1: Hiragana (${hira.done}/${hira.total})`
      : !kata.completed
        ? `Tahap 2: Katakana (${kata.done}/${kata.total})`
        : !kanji.completed
          ? `Tahap 3: Kanji Dasar (${kanji.done}/${kanji.total})`
          : 'Semua Aksara Lulus ✅';
    const needReview = getNeedsReviewVocabIds(this.state).length;
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal">
          <div class="modal-header">
            <div>
              <h2>💻 Meja Belajar & Laptop</h2>
              <p class="modal-subtitle">Level Bahasa: <strong>${lang.title}</strong> (${this.state.stats.bahasaXp} XP) · Karier: <strong>Rank ${rank.rank} (${rank.label})</strong></p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          <div class="progress-bar-wrap">
            <div class="progress-bar-fill" style="width:${lang.progressPct}%"></div>
          </div>

          <div class="option-list">
            <button class="btn btn-primary option-btn" data-action="open-script-track">
              🔤 Kurikulum Aksara (Hiragana → Katakana → Kanji) · <strong>${stageSummary}</strong>
            </button>
            <button class="btn btn-sage option-btn" data-action="open-flashcard-review" data-deck="learning">
              🃏 Review Flashcard Kosakata Bertahap (${needReview} kata aktif — balik kartu & hilangkan arti!)
            </button>
            <button class="btn option-btn" data-action="start-flashcard">
              🧠 Kuis Cepat Flashcard — 3 Soal (+15–30 XP Bahasa, buka kosakata, -10 Energi)
            </button>
            <button class="btn option-btn" data-action="start-color-mix">
              🎨 Racik Warna Tema Jepang (Mini-Game 5 Botol · ¥1.200–¥2.400, +12 XP, +6 Mental)
            </button>
            <button class="btn option-btn" data-action="study-jp">
              📚 Belajar Mandiri & Catat 1 Kosakata Baru (+${hasPoster ? 23 : 18} XP Bahasa, -15 Energi)
            </button>
            ${
              this.state.path === 'freelance'
                ? `<button class="btn option-btn" data-action="start-work" ${this.state.workedToday ? 'disabled' : ''}>
                    💼 ${this.state.workedToday ? 'Sudah menyelesaikan proyek hari ini' : 'Buka Brief Klien Freelance (Minigame Susun Spesifikasi)'}
                  </button>`
                : ''
            }
            <button class="btn option-btn" data-action="switch-career">
              🔄 Ganti Jalur Karier (Saat ini: ${this.state.path === 'pekerja' ? 'Pekerja Shift' : 'Freelance'})
            </button>
          </div>
        </div>
      </div>
    `;
  }

  private renderKitchenModal(): string {
    const s = this.state;
    const inv = s.inventory.filter((i) => i.qty > 0);
    const hasQty = (id: string, qty: number) => {
      const found = s.inventory.find((i) => i.id === id);
      return Boolean(found && found.qty >= qty);
    };

    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:560px;">
          <div class="modal-header">
            <div>
              <h2>🍚 Rice Cooker & Dapur Mini (自炊)</h2>
              <p class="modal-subtitle">Tingkat Kenyang: ${s.stats.lapar}% · Kesehatan: ${s.stats.kesehatan}%</p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          <h3 style="margin:6px 0 6px;font-size:14.5px;">🍳 Resep Masak Mandiri (自炊 · Lebih Kenyang, Sehat & Obat Rindu Rumah)</h3>
          <div class="option-list" style="margin-bottom:12px;">
            ${COOKING_RECIPES.map((rec) => {
              const canCook = rec.ingredients.every((ing) => hasQty(ing.itemId, ing.qty));
              const reqText = rec.ingredients
                .map((ing) => `${JP_VOCAB[ing.itemId]?.jp ?? ing.itemId} ×${ing.qty}`)
                .join(' + ');
              return `
                <button class="btn ${canCook ? 'btn-sage' : ''} option-btn" data-action="cook-recipe" data-recipe="${rec.id}" ${canCook ? '' : 'disabled'}>
                  ${rec.icon} <strong>${rec.name}</strong> (${rec.jpTag}) — Bahan: ${reqText} · +${rec.hungerRestore} Kenyang, +${rec.healthDelta} Sehat, +${rec.mentalDelta} Mental
                </button>
              `;
            }).join('')}
          </div>

          <h3 style="margin:6px 0 6px;font-size:14.5px;">🍱 Stok Makanan Siap Makan</h3>
          ${
            inv.length === 0
              ? `<p style="font-size:14px;color:var(--ink-soft);">Stok makanan di kamar habis! Pergilah ke <strong>Konbini</strong> (tips: 🌙 Malam ada Diskon 割引 -30%!).</p>`
              : `<div class="option-list">
                  ${inv
                    .map(
                      (item) => `
                      <button class="btn option-btn" data-action="eat-item" data-item="${item.id}">
                        🍽️ Makan <strong>${item.name}</strong> (Sisa: ${item.qty}) — +${item.hungerRestore} Kenyang, ${item.healthDelta >= 0 ? '+' : ''}${item.healthDelta} Sehat
                      </button>
                    `
                    )
                    .join('')}
                </div>`
          }

          <div class="modal-footer">
            <span style="font-size:12.5px;color:var(--ink-soft);">Tip: Beli 野菜セット (Sayur) + 卵 (Telur) saat Malam (割引 -30%) untuk masak 自炊 super hemat!</span>
            <button class="btn btn-sm btn-primary" data-action="open-konbini">🏪 Ke Konbini</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderBoardModal(): string {
    const s = this.state;
    const daysLeft = Math.max(0, s.rentDueDay - s.day + 1);
    const rank = getCareerRankInfo(s.path, s.workCount);
    const streakBonus = getStreakBonusYen(s.workStreak);
    const goalDef = LIFE_GOAL_DEFS.find((g) => g.id === s.lifeGoal) ?? LIFE_GOAL_DEFS[0];
    const goalDone = isLifeGoalCompleted(s);
    const milestones = getUnlockedMilestones(s);
    const readyBonds = getAvailableBondEvents(s).length;

    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:620px;">
          <div class="modal-header">
            <div>
              <h2>📌 Papan Kamar: Tagihan, Karier & Dekorasi</h2>
              <p class="modal-subtitle">Sewa 家賃: ${daysLeft} hari lagi · Kiriman Ibu: ¥${s.totalRemittedYen.toLocaleString('id-ID')} · 🛋️ ${s.decorUnlocked.length}/${DECOR_CATALOG.length} Dekor</p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          <div class="jp-dialogue-box" style="margin-bottom:8px;">
            <div class="jp-speaker">Kertas Tagihan Apartemen</div>
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
              ${formatVocabChipHTML(s, 'yachin')}
              <div style="font-size:15px;font-weight:900;color:var(--coral);">
                ¥${s.rentAmount.toLocaleString('id-ID')} · ${daysLeft} hari lagi
              </div>
            </div>
          </div>

          ${
            s.postChapterMode
              ? `<div class="rank-banner" style="background:linear-gradient(135deg,#e8f6ff 0%,#d7ecff 100%);">
                  <strong>🌟 Mode Kolektor Pasca-Bab 1 (Hari ${s.day})</strong>
                  <div style="font-size:12px;margin-top:4px;color:var(--ink-soft);">
                    🏆 ${milestones.length}/${MILESTONE_DEFS.length} Prestasi ·
                    ❤️ ${s.seenEvents.filter((id) => id.startsWith('bond_')).length}/${NPC_BOND_EVENTS.length} Bond ·
                    🎓 ${Number(s.scriptProgress.hiraganaDone) + Number(s.scriptProgress.katakanaDone) + Number(s.scriptProgress.kanjiDone)}/3 Aksara ·
                    ✓ ${getMasteredVocabCount(s)}/${JP_VOCAB_LIST.length} Kata Hafal
                  </div>
                </div>`
              : ''
          }

          <div class="rank-banner" style="margin-bottom:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
              <span>🏅 <strong>Rank ${rank.rank} — ${rank.label}</strong> (${rank.jpTitle})</span>
              <span style="font-weight:900;color:var(--sage);">+¥${rank.bonusYen.toLocaleString('id-ID')}/kerja</span>
            </div>
            <div style="font-size:12px;margin-top:4px;color:var(--ink-soft);">
              ${goalDef.icon} Impian: <strong>${goalDef.title}</strong> (${goalDone ? '✅ Tercapai' : goalDef.targetText}) ·
              Streak: <strong>${s.workStreak} hari</strong>${streakBonus > 0 ? ` (+¥${streakBonus.toLocaleString('id-ID')})` : ''}
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin:8px 0 12px;padding:8px 10px;background:#fff7e8;border:1.8px dashed var(--ink);border-radius:12px;">
            <span style="font-size:12.5px;font-weight:800;color:var(--ink-soft);">
              📋 Misi Bab 1, Relasi 6 NPC & 10 Prestasi kini rapi satu pintu di Jurnal!
            </span>
            <button class="btn btn-sm btn-primary" data-action="open-diary-goals">
              📔 Buka Misi & Relasi ${readyBonds > 0 ? `(❗ ${readyBonds})` : '→'}
            </button>
          </div>

          <h3 style="margin:6px 0 8px;font-size:15px;">🛋️ Dekorasi Kamar 1K (Muncul langsung di ruangan!)</h3>
          <div class="cards-grid-2">
            ${DECOR_CATALOG.map((d) => {
              const owned = s.decorUnlocked.includes(d.id);
              return `
                <div class="choice-card ${owned ? 'selected' : ''}" style="cursor:default;">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-size:24px;">${d.icon}</span>
                    <strong>${owned ? '✅ Terpasang' : `¥${d.price.toLocaleString('id-ID')}`}</strong>
                  </div>
                  <h3>${d.name}</h3>
                  <p>${d.desc}</p>
                  ${
                    owned
                      ? ''
                      : `<button class="btn btn-sm btn-primary" style="margin-top:8px;" data-action="buy-decor" data-decor="${d.id}" ${s.yen < d.price ? 'disabled' : ''}>Beli & Pasang</button>`
                  }
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  private renderDoorModal(): string {
    const s = this.state;
    const needsClinic = s.stats.kesehatan < 75;
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal">
          <div class="modal-header">
            <div>
              <h2>🚪 Keluar Apartemen — Peta Lingkungan</h2>
              <p class="modal-subtitle">Mau pergi ke mana ${TIME_LABELS[s.timeBlock].label.toLowerCase()} ini? (${s.weather === 'hujan' ? '🌧️ Hujan' : '☀️ Cerah'})</p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          <div class="cards-grid-2">
            <button class="choice-card" data-action="open-konbini">
              <div class="choice-card-icon">🏪</div>
              <h3>Konbini (Minimarket)</h3>
              <p>Beli makanan dari rak bertulisan Jepang & hadapi pertanyaan kasir dengan timer antrean.</p>
              <div class="choice-tag">Belanja & Latihan Bahasa</div>
            </button>

            <button class="choice-card" data-action="start-work" ${s.workedToday ? 'disabled' : ''}>
              <div class="choice-card-icon">${s.path === 'pekerja' ? '📦' : '☕'}</div>
              <h3>${s.path === 'pekerja' ? 'Shift Gudang (Sortir Paket)' : 'Kafe Klien (Brief Freelance)'}</h3>
              <p>${
                s.workedToday
                  ? 'Kamu sudah menyelesaikan pekerjaan hari ini. Istirahatlah atau jalan santai.'
                  : s.path === 'pekerja'
                    ? 'Sortir 4 paket bertulisan Kanji ke rak yang tepat bersama Senpai Sato.'
                    : 'Susun 3 spesifikasi desain sesuai brief bahasa Jepang dari klien lokal.'
              }</p>
              <div class="choice-tag">${s.workedToday ? 'Selesai hari ini' : 'Minigame Interaktif + Yen'}</div>
            </button>

            <button class="choice-card" data-action="visit-park" ${s.visitedParkToday ? 'disabled' : ''}>
              <div class="choice-card-icon">🌳</div>
              <h3>Taman & Kuil Lokal</h3>
              <p>${
                s.visitedParkToday
                  ? 'Sudah jalan santai di taman hari ini.'
                  : 'Jalan santai gratis, pulihkan homesick, dan temui Kenji atau warga lokal untuk melatih percakapan.'
              }</p>
              <div class="choice-tag">Gratis · +Mental & Relasi NPC</div>
            </button>

            <button class="choice-card" data-action="visit-clinic">
              <div class="choice-card-icon">🏥</div>
              <h3>Klinik & Apotek Lokal</h3>
              <p>${
                needsClinic
                  ? `Kesehatanmu saat ini ${s.stats.kesehatan}%. Periksa ke dokter & pahami aturan minum obat Jepang.`
                  : `Kesehatanmu masih baik (${s.stats.kesehatan}%), tapi kamu tetap bisa periksa jika merasa kurang enak badan.`
              }</p>
              <div class="choice-tag">Biaya ¥1.200 · +45 Kesehatan</div>
            </button>
          </div>

          <div class="modal-footer">
            <div style="font-size:12.5px;color:var(--ink-soft);">
              Poster di dekat pintu: ${formatVocabChipHTML(s, 'gomi')}
            </div>
            <button class="btn btn-sm" data-action="learn-door-gomi">🔍 Baca Poster Sampah</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderFlowGuideModal(): string {
    const s = this.state;
    const daysLeft = Math.max(0, s.rentDueDay - s.day + 1);
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:590px;">
          <div class="modal-header">
            <div>
              <h2>🧭 Panduan Alur Santai — Bebas Tapi Terarah</h2>
              <p class="modal-subtitle">Tidak ada urutan wajib! Kamu bebas menjelajah kapan saja — berikut ritme harian agar terasa ringan:</p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          <div class="rhythm-grid">
            <div class="rhythm-card">
              <div class="rhythm-title">🌅 1. Pagi — Pemanasan Bahasa</div>
              <p>Selesaikan <strong>1 pelajaran Hiragana → Katakana → Kanji</strong> (cuma 1 menit!) atau cek pesan hangat di Ponsel.</p>
            </div>
            <div class="rhythm-card">
              <div class="rhythm-title">☀️ 2. Siang — Kerja & Tabungan</div>
              <p>Kerjakan 1 shift/proyek harian agar sewa kamar <strong>家賃 ¥${s.rentAmount.toLocaleString('id-ID')}</strong> (${daysLeft} hari lagi) selalu aman.</p>
            </div>
            <div class="rhythm-card">
              <div class="rhythm-title">🌇 3. Sore — Bebas Jelajah & Relasi</div>
              <p>Ikuti tanda <strong>❗ Cerita Baru</strong>, ngobrol warga, belajar <strong>2 kata baru tiap interaksi</strong>, belanja outfit/furnitur, atau elus kucing!</p>
            </div>
            <div class="rhythm-card">
              <div class="rhythm-title">🌙 4. Malam — Diskon & Istirahat</div>
              <p>Berburu diskon <strong>Konbini 割引 -30%</strong>, masak hemat <strong>自炊</strong>, lalu klik <strong>🛏️ Pulang Tidur</strong> untuk lanjut hari berikutnya.</p>
            </div>
          </div>

          <div class="jp-dialogue-box" style="margin-top:10px;background:#eef8ec;border-color:var(--sage);font-size:13px;line-height:1.5;">
            <strong>💡 Tips Kebebasan:</strong> Kompas saran di kiri bawah selalu bisa kamu klik untuk <strong>diantar 1-klik</strong>, atau klik tombol <strong>(−)</strong> bila ingin layar bersih dan berjalan bebas sendiri!
          </div>

          <div class="modal-footer">
            <button class="btn btn-sm" data-action="open-town-map">🗺️ Buka Peta Rekomendasi</button>
            <button class="btn btn-primary" data-action="close-modal">Siap, Lanjut Main! →</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderTownMapModal(): string {
    const s = this.state;
    const f = this.mapFilter;
    const matchesFilter = (lm: TownLandmark): boolean => {
      if (f === 'all') return true;
      if (f === 'kerja') return ['warehouse', 'cafe', 'ramen', 'postoffice', 'office'].includes(lm.kind);
      if (f === 'makan')
        return [
          'konbini',
          'supermarket',
          'ramen',
          'bakery',
          'vending',
          'cafe',
          'clothing',
          'furniture',
          'electronics',
          'bikeshop',
          'bookstore',
        ].includes(lm.kind);
      if (f === 'warga') return ['apartment', 'cityhall', 'station', 'clinic', 'laundry', 'postoffice', 'signpost'].includes(lm.kind);
      if (f === 'santai') return ['park', 'sento', 'bookstore', 'cat'].includes(lm.kind);
      return true;
    };
    const list = TOWN_LANDMARKS.filter(matchesFilter);
    const tabs: { id: typeof f; label: string }[] = [
      { id: 'all', label: `Semua (${TOWN_LANDMARKS.length})` },
      { id: 'kerja', label: '💼 Kerja & Baito' },
      { id: 'makan', label: '🍜 Makan & Belanja' },
      { id: 'warga', label: '🏛️ Layanan' },
      { id: 'santai', label: '🐾 Santai & Kucing' },
    ];

    // Pick 3 smart recommendations for right now (still letting player explore all 27 freely!)
    const recPicks: { icon: string; name: string; reason: string; target: string; isBond?: boolean }[] = [];
    if (!s.workedToday) {
      recPicks.push(
        s.path === 'freelance'
          ? { icon: '☕', name: 'Kafe Ibu Tanaka', reason: 'Kerja Freelance Hari Ini', target: 'town_cafe' }
          : { icon: '📦', name: 'Gudang Senpai Sato', reason: 'Shift Kerja Hari Ini', target: 'town_warehouse' }
      );
    }
    if (!s.seenEvents.includes(SIDE_STORY_EVENTS.office_dimas.id) || getNpcAvailableBondEvent(s, 'dimas')) {
      recPicks.push({ icon: '🏢', name: 'Menara Perkantoran', reason: '❗ Cerita Mas Dimas', target: 'town_office' });
    } else if (!s.seenEvents.includes(SIDE_STORY_EVENTS.boutique_rina.id) || getNpcAvailableBondEvent(s, 'rina')) {
      recPicks.push({ icon: '👕', name: 'Butik Pakaian', reason: '❗ Cerita Rina', target: 'town_clothing' });
    } else if (!s.seenEvents.includes(SIDE_STORY_EVENTS.supermarket_obaa.id)) {
      recPicks.push({ icon: '🛒', name: 'Supermarket Sakura', reason: '❗ Side Story Warga', target: 'town_supermarket' });
    }
    if (!s.registeredAddress && recPicks.length < 3) {
      recPicks.push({ icon: '🏛️', name: 'Balai Kota Sakura', reason: 'Daftar Domisili (+¥2.000)', target: 'town_cityhall' });
    }
    if (recPicks.length < 3) {
      recPicks.push({
        icon: '🏪',
        name: 'Konbini 24H',
        reason: s.timeBlock === 'malam' ? 'Diskon Malam 割引 -30%!' : 'Bekal & 2 Kata Baru',
        target: 'town_konbini',
      });
    }
    if (recPicks.length < 3) {
      recPicks.push({ icon: '🌸', name: 'Taman Sakura', reason: 'Ngobrol Warga & Santai', target: 'town_park' });
    }

    return `
      <div class="modal-backdrop">
        <div class="parchment-modal">
          <div class="modal-header">
            <div>
              <h2>🗺️ Peta Cepat Lingkungan Sakura</h2>
              <p class="modal-subtitle">Pilih rekomendasi cepat di atas atau bebas jelajah ke semua 27 lokasi kota!</p>
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              <button class="btn btn-sm btn-sage" data-action="compass-go" data-target="room_futon" title="Pulang ke Kamar 1K & langsung ke Futon">
                🛏️ Pulang Tidur
              </button>
              <button class="btn btn-sm" data-action="close-modal">✕</button>
            </div>
          </div>

          <div class="map-rec-strip">
            <div style="font-size:12px;font-weight:900;color:var(--ink);margin-bottom:6px;">⭐ Rekomendasi Sekarang (1-Klik Langsung Antar)</div>
            <div class="map-rec-row">
              ${recPicks
                .slice(0, 3)
                .map(
                  (r) => `
                  <button class="map-rec-btn" data-action="town-walk-to" data-lm="${r.target}">
                    <span style="font-size:18px;">${r.icon}</span>
                    <span>
                      <strong>${r.name}</strong><br/>
                      <small>${r.reason}</small>
                    </span>
                  </button>
                `
                )
                .join('')}
            </div>
          </div>

          <div class="map-filter-bar">
            ${tabs
              .map(
                (t) => `
                <button class="btn btn-sm ${f === t.id ? 'btn-primary' : ''}" data-action="map-filter" data-filter="${t.id}">
                  ${t.label}
                </button>
              `
              )
              .join('')}
          </div>

          <div class="cards-grid-2">
            ${list
              .map((lm) => {
                const s = this.state;
                const careerEv = getPendingCareerStoryEvent(s);
                const hasAlert =
                  (lm.kind === 'office' &&
                    (!s.seenEvents.includes(SIDE_STORY_EVENTS.office_dimas.id) ||
                      Boolean(getNpcAvailableBondEvent(s, 'dimas')))) ||
                  (lm.kind === 'clothing' &&
                    (!s.seenEvents.includes(SIDE_STORY_EVENTS.boutique_rina.id) ||
                      Boolean(getNpcAvailableBondEvent(s, 'rina')))) ||
                  (lm.kind === 'supermarket' && !s.seenEvents.includes(SIDE_STORY_EVENTS.supermarket_obaa.id)) ||
                  (lm.kind === 'sento' && !s.seenEvents.includes(SIDE_STORY_EVENTS.sento_rain.id)) ||
                  (lm.kind === 'postoffice' && !s.seenEvents.includes(SIDE_STORY_EVENTS.postoffice_letter.id)) ||
                  (lm.kind === 'bookstore' && !s.seenEvents.includes(SIDE_STORY_EVENTS.bookstore_manga.id)) ||
                  (lm.kind === 'station' && !s.seenEvents.includes(SIDE_STORY_EVENTS.station_tourist.id)) ||
                  (lm.kind === 'park' &&
                    (Boolean(getNpcAvailableBondEvent(s, 'kenji')) || Boolean(getNpcAvailableBondEvent(s, 'hana')))) ||
                  (lm.kind === 'warehouse' &&
                    (Boolean(getNpcAvailableBondEvent(s, 'mentor') && s.path === 'pekerja') ||
                      Boolean(careerEv && careerEv.pathFilter === 'pekerja'))) ||
                  (lm.kind === 'cafe' &&
                    (Boolean(getNpcAvailableBondEvent(s, 'mentor') && s.path === 'freelance') ||
                      Boolean(careerEv && careerEv.pathFilter === 'freelance')));
                return `
                <button class="choice-card" data-action="town-walk-to" data-lm="${lm.id}">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <span style="font-size:24px;">${lm.icon}</span>
                    ${hasAlert ? `<span class="story-alert-pill">❗ Cerita Baru</span>` : `<span style="font-size:12px;font-weight:800;color:var(--teal);">${lm.jpSign}</span>`}
                  </div>
                  <h3>${lm.name}</h3>
                  <p>${lm.actionLabel}</p>
                </button>
              `;
              })
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  private renderVendingModal(translated: boolean): string {
    const s = this.state;
    const knownMachine = isVocabUnderstood(s, 'jidouhanbaiki', translated);
    const knownTemp = isVocabUnderstood(s, 'tsumetai', translated);
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:560px;">
          <div class="modal-header">
            <div>
              <h2>🥤 ${knownMachine ? 'Mesin Penjual Otomatis (自動販売機)' : '自動販売機'}</h2>
              <p class="modal-subtitle">Saldo: <strong>¥${s.yen.toLocaleString('id-ID')}</strong> · 5 pilihan minuman hangat & dingin khas Jepang.</p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          <div class="jp-dialogue-box">
            <div class="jp-speaker">Label Tombol Suhu</div>
            <div class="jp-sentence">
              ${formatSentenceWithVocab(s, 'つめた〜い / あたたか〜い', ['tsumetai'], translated)}
            </div>
            <div class="jp-context-clue">
              ${knownTemp ? 'Biru = Dingin (Tsumetai), Merah = Hangat (Atatakai).' : 'Ada deretan label berwarna biru di baris atas dan merah di baris bawah.'}
            </div>
          </div>

          <div class="option-list">
            ${VENDING_CATALOG.map((item) => {
              const perks = [
                item.hungerDelta ? `+${item.hungerDelta} Kenyang` : '',
                item.energyDelta ? `+${item.energyDelta} Energi` : '',
                item.mentalDelta ? `+${item.mentalDelta} Mental` : '',
                item.healthDelta ? `+${item.healthDelta} Sehat` : '',
              ]
                .filter(Boolean)
                .join(', ');
              return `
                <button class="btn option-btn" data-action="vending-buy" data-drink="${item.id}" ${s.yen < item.price ? 'disabled' : ''}>
                  ${item.icon} ${item.name} (${item.jpName}) — <strong>¥${item.price}</strong> (${perks})
                </button>
              `;
            }).join('')}
          </div>

          <div class="modal-footer">
            <button class="btn btn-sm btn-sage" data-action="translate-vending" ${knownMachine && knownTemp ? 'disabled' : ''}>
              📱 ${knownMachine && knownTemp ? 'Label mesin sudah kamu pahami!' : 'Scan Mesin pakai Translate HP (-2 Mental, +10 XP)'}
            </button>
            <button class="btn btn-sm" data-action="close-modal">Tutup</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderSignpostModal(translated: boolean): string {
    const s = this.state;
    const knownAll = isVocabUnderstood(s, 'eki', translated) && isVocabUnderstood(s, 'gomi', translated);
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:540px;">
          <div class="modal-header">
            <div>
              <h2>🪧 Papan Petunjuk Lingkungan</h2>
              <p class="modal-subtitle">Berdiri di persimpangan jalan antara Apartemen Sakura dan Konbini.</p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          <div class="jp-dialogue-box">
            <div class="jp-speaker">Papan Arah Jalan</div>
            <div class="jp-sentence">
              ← ${formatSentenceWithVocab(s, '駅 · 商店街', ['eki'], translated)} →
            </div>
            <div class="jp-context-clue">Kiri mengarah ke stasiun kereta lokal, kanan menuju deretan toko, kafe, dan taman Sakura.</div>
          </div>

          <div class="jp-dialogue-box">
            <div class="jp-speaker">Pengumuman RT Lokal</div>
            <div style="margin-top:4px;">${formatVocabChipHTML(s, 'gomi', translated)}</div>
          </div>

          <div class="modal-footer">
            <button class="btn btn-sm btn-sage" data-action="translate-signpost" ${knownAll ? 'disabled' : ''}>
              📱 ${knownAll ? 'Semua papan sudah kamu pahami!' : 'Baca & Catat Kosakata Papan (+10 XP Bahasa)'}
            </button>
            <button class="btn btn-sm btn-primary" data-action="close-modal">Lanjut Jalan</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderCityHallModal(translated: boolean): string {
    const s = this.state;
    const allKnown =
      isVocabUnderstood(s, 'juminhyo', translated) && isVocabUnderstood(s, 'hokensho', translated);
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:560px;">
          <div class="modal-header">
            <div>
              <h2>🏛️ Loket Balai Kota Sakura (区役所)</h2>
              <p class="modal-subtitle">Staf Aoi-san menyambutmu dengan senyum ramah di loket kependudukan.</p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          <div class="jp-dialogue-box">
            <div class="jp-speaker">Aoi-san (Staf Balai Kota)</div>
            <div class="jp-sentence">
              「${formatSentenceWithVocab(s, '住民票の登録と、保険証の発行ですね！', ['juminhyo', 'hokensho'], translated)}」
            </div>
            <div class="jp-context-clue">
              Aoi-san menyodorkan formulir domisili dan kartu hijau Asuransi Kesehatan Nasional Jepang.
            </div>
          </div>

          ${
            s.registeredAddress
              ? `
                <div class="jp-dialogue-box" style="background:#eef8ec;border-color:var(--sage);">
                  <strong>✅ Registrasi Kependudukan Sudah Selesai!</strong>
                  <p style="margin:6px 0 0;font-size:14px;">
                    Alamat kamarmu di Sakura-sou sudah terdaftar dan <strong>Kartu Asuransi Kesehatan (保険証)</strong> aktif — biaya berobat di Klinik Sakura kini hanya <strong>¥500</strong>!
                  </p>
                </div>
                <div class="modal-footer">
                  <span></span>
                  <button class="btn btn-primary" data-action="close-modal">Terima Kasih, Aoi-san!</button>
                </div>
              `
              : `
                <div class="option-list">
                  <button class="btn btn-primary option-btn" data-action="complete-cityhall-reg">
                    ✍️ Isi Formulir Domisili (住民票) & Ambil Kartu Asuransi (保険証) — Gratis! (+¥2.000 Tunjangan Adaptasi & Diskon Klinik)
                  </button>
                </div>
                <div class="modal-footer">
                  <button class="btn btn-sm btn-sage" data-action="translate-cityhall" ${allKnown ? 'disabled' : ''}>
                    📱 ${allKnown ? 'Istilah loket sudah kamu pahami!' : 'Cek Formulir pakai Translate HP (-2 Mental)'}
                  </button>
                </div>
              `
          }
        </div>
      </div>
    `;
  }

  private renderPlaceVisitModal(place: 'warehouse' | 'cafe'): string {
    const s = this.state;
    if (place === 'cafe') {
      return `
        <div class="modal-backdrop">
          <div class="parchment-modal" style="max-width:520px;">
            <div class="modal-header">
              <div>
                <h2>☕ Kafe Kissa Tanaka (喫茶店)</h2>
                <p class="modal-subtitle">Aroma kopi panggang hangat menyambutmu di balik pintu kaca.</p>
              </div>
              <button class="btn btn-sm" data-action="close-modal">✕</button>
            </div>
            <p style="font-size:14.5px;line-height:1.55;">
              Ibu Tanaka tersenyum dari balik meja bar. ${
                s.path === 'freelance'
                  ? 'Proyek freelance hari ini sudah selesai—kamu bisa bersantai sambil menikmati kopi hangat di sini.'
                  : 'Kamu sedang menempuh <strong>Jalur Pekerja</strong>, namun kamu bebas mampir ngopi atau berpindah ke <strong>Jalur Freelance</strong> di sini.'
              }
            </p>
            <div class="option-list">
              ${CAFE_MENU_CATALOG.map((item) => {
                const perks = [
                  item.hungerDelta ? `+${item.hungerDelta} Kenyang` : '',
                  item.mentalDelta ? `+${item.mentalDelta} Mental` : '',
                  item.energyDelta ? `+${item.energyDelta} Energi` : '',
                  item.xpDelta ? `+${item.xpDelta} XP` : '',
                ]
                  .filter(Boolean)
                  .join(', ');
                return `
                  <button
                    class="btn ${item.id === 'drip_coffee' ? 'btn-primary' : ''} option-btn"
                    data-action="buy-instant-item"
                    data-shop="cafe"
                    data-item="${item.id}"
                    ${s.yen < item.price ? 'disabled' : ''}
                  >
                    ${item.icon} ${item.name} (${item.jpName}) — <strong>¥${item.price}</strong> · ${perks}
                  </button>
                `;
              }).join('')}
              <button class="btn btn-sage option-btn" data-action="start-color-mix">
                🎨 Latihan Racik Warna Poster Kafe (Mini-Game 5 Botol · ¥1.200–¥2.400)
              </button>
              ${
                s.path !== 'freelance'
                  ? `<button class="btn option-btn" data-action="switch-and-work" data-target-path="freelance">
                      💻 Beralih ke Jalur Freelance & Ambil Proyek Klien
                    </button>`
                  : ''
              }
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:520px;">
          <div class="modal-header">
            <div>
              <h2>📦 Gudang Logistik Sato (物流倉庫)</h2>
              <p class="modal-subtitle">Suara troli kardus dan truk pengiriman terdengar sibuk dari dalam.</p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>
          <p style="font-size:14.5px;line-height:1.55;">
            Senpai Sato melambaikan tangan dari pintu gudang. Saat ini kamu sedang menempuh <strong>Jalur Freelance</strong>—mau sekadar menyapa atau mencoba beralih ke <strong>Jalur Pekerja Shift</strong>?
          </p>
          <div class="option-list">
            <button class="btn btn-primary option-btn" data-action="switch-and-work" data-target-path="pekerja">
              📦 Beralih ke Jalur Pekerja & Mulai Shift Gudang
            </button>
            <button class="btn option-btn" data-action="close-modal">
              👋 Sapa Singkat ("Otsukaresama desu!") & Lanjut Eksplorasi
            </button>
          </div>
        </div>
      </div>
    `;
  }

  private renderKonbiniShopModal(translated: boolean): string {
    const s = this.state;
    const nightDiscount = isNightDiscountActive(s);
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal">
          <div class="modal-header">
            <div>
              <h2>🏪 Konbini — Rak Makanan</h2>
              <p class="modal-subtitle">Saldo: <strong>¥${s.yen.toLocaleString('id-ID')}</strong> · Waktu: ${TIME_LABELS[s.timeBlock].icon} ${TIME_LABELS[s.timeBlock].label}</p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          ${
            nightDiscount
              ? `<div class="discount-banner">🏷️ STIKER KUNING MALAM AKTIF! Makanan segar & siap saji mendapat diskon <strong>割引 -30%</strong>!</div>`
              : `<div style="font-size:12px;color:var(--ink-soft);margin-bottom:10px;">💡 Tips perantau: Datang saat <strong>🌙 Malam (21.00)</strong> untuk berburu stiker diskon <strong>割引 -30%</strong>!</div>`
          }

          <div class="cards-grid-2">
            ${KONBINI_PRODUCTS.map((p) => {
              const v = JP_VOCAB[p.vocabId];
              const known = isVocabUnderstood(s, p.vocabId, translated);
              const { price, discounted, originalPrice } = getKonbiniPrice(s, p);
              return `
                <button class="choice-card" data-action="pick-konbini-item" data-prod="${p.id}" ${s.yen < price ? 'disabled' : ''}>
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-size:28px;">${p.icon}</span>
                    <span>
                      ${discounted ? `<span class="price-strike">¥${originalPrice}</span>` : ''}
                      <strong>¥${price}</strong>
                      ${discounted ? `<span class="discount-tag">割引-30%</span>` : ''}
                    </span>
                  </div>
                  <h3>${v.jp}</h3>
                  ${
                    known
                      ? `<p><strong>${v.romaji}</strong> — ${v.meaning}<br/><small>${p.description}</small></p>`
                      : `<p style="color:var(--coral);font-style:italic;">Label belum terbaca. Petunjuk visual: ${v.hint}</p>`
                  }
                </button>
              `;
            }).join('')}
          </div>

          <div class="modal-footer">
            <button class="btn btn-sm btn-sage" data-action="translate-konbini" ${translated ? 'disabled' : ''}>
              📱 ${translated ? 'Sudah diterjemahkan (Masuk Kosakata!)' : 'Scan Label pakai Translate HP (-3 Mental, buka arti & simpan)'}
            </button>
            <button class="btn btn-sm" data-action="close-modal">Batal</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderClothingShopModal(): string {
    const s = this.state;
    const ownedCount = s.outfitsUnlocked.length;
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal">
          <div class="modal-header">
            <div>
              <h2>👕 Butik Pakaian Sakura (洋服店)</h2>
              <p class="modal-subtitle">
                Saldo: <strong>¥${s.yen.toLocaleString('id-ID')}</strong> · Koleksi: <strong>${ownedCount}/${OUTFIT_CATALOG.length} Outfit</strong> · Langsung berubah di Kamar, Kota & semua Gedung!
              </p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          <div class="cards-grid-2">
            ${OUTFIT_CATALOG.map((item) => {
              const owned = s.outfitsUnlocked.includes(item.id);
              const equipped = s.equippedOutfit === item.id;
              const disabled = !owned && s.yen < item.price;
              return `
                <button
                  class="choice-card ${equipped ? 'selected' : ''}"
                  data-action="buy-equip-outfit"
                  data-outfit="${item.id}"
                  ${disabled ? 'disabled' : ''}
                >
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                    <div style="display:flex;align-items:center;gap:8px;">
                      <span style="font-size:24px;">${item.icon}</span>
                      <span
                        style="display:inline-flex;width:28px;height:16px;border-radius:6px;overflow:hidden;border:2px solid var(--ink);"
                        title="Palet warna pakaian"
                      >
                        <span style="flex:1;background:${item.coatColor};"></span>
                        <span style="flex:1;background:${item.pantsColor};"></span>
                      </span>
                    </div>
                    <strong>${owned ? (equipped ? '✅ Dipakai' : 'Dimiliki') : `¥${item.price.toLocaleString('id-ID')}`}</strong>
                  </div>
                  <h3>${item.name}</h3>
                  <div style="font-size:11.5px;font-weight:800;color:var(--teal);margin-bottom:4px;">${item.jpName}</div>
                  <p>${item.desc}</p>
                  <div class="choice-tag">
                    ${
                      equipped
                        ? '✨ Sedang Dipakai Raka'
                        : owned
                          ? '👕 Klik untuk Ganti Pakai'
                          : `🛍️ Beli & Pakai (+${item.mentalBonus} Mental)`
                    }
                  </div>
                </button>
              `;
            }).join('')}
          </div>

          <div class="modal-footer">
            <span style="font-size:12.5px;color:var(--ink-soft);">Staf Butik: "Silakan ganti outfit kapan saja tanpa biaya!"</span>
            <button class="btn btn-sm btn-primary" data-action="close-modal">Selesai</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderFurnitureShopModal(): string {
    const s = this.state;
    const ownedCount = DECOR_CATALOG.filter((d) => s.decorUnlocked.includes(d.id)).length;
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal">
          <div class="modal-header">
            <div>
              <h2>🛋️ Toko Furnitur Sakura (家具屋)</h2>
              <p class="modal-subtitle">
                Saldo: <strong>¥${s.yen.toLocaleString('id-ID')}</strong> · Terpasang di Kamar 1K: <strong>${ownedCount}/${DECOR_CATALOG.length} Furnitur</strong> · Pengiriman gratis ke Apartemen Sakura-sou!
              </p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          <div class="cards-grid-2">
            ${DECOR_CATALOG.map((d) => {
              const owned = s.decorUnlocked.includes(d.id);
              const disabled = owned || s.yen < d.price;
              return `
                <button
                  class="choice-card ${owned ? 'selected' : ''}"
                  data-action="buy-decor"
                  data-decor="${d.id}"
                  ${disabled ? 'disabled' : ''}
                >
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                    <span style="font-size:26px;">${d.icon}</span>
                    <strong>${owned ? '✅ Terpasang' : `¥${d.price.toLocaleString('id-ID')}`}</strong>
                  </div>
                  <h3>${d.name}</h3>
                  <p>${d.desc}</p>
                  <div class="choice-tag">
                    ${owned ? '🏠 Sudah Terpasang di Kamar 1K' : `📦 Beli & Kirim ke Kamar (+${d.mentalBonus} Mental)`}
                  </div>
                </button>
              `;
            }).join('')}
          </div>

          <div class="modal-footer">
            <span style="font-size:12.5px;color:var(--ink-soft);">Pulang ke Kamar 1K untuk melihat langsung furnitur barumu terpasang!</span>
            <button class="btn btn-sm btn-primary" data-action="close-modal">Tutup Showroom</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderSupermarketModal(): string {
    const s = this.state;
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal">
          <div class="modal-header">
            <div>
              <h2>🛒 Supermarket & Pojok 100 Yen (スーパー・百均)</h2>
              <p class="modal-subtitle">
                Saldo: <strong>¥${s.yen.toLocaleString('id-ID')}</strong> · Bahan segar masuk ke dapur Kamar 1K, kebutuhan 100 Yen & buku langsung terasa manfaatnya!
              </p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          <div class="cards-grid-2">
            ${SUPERMARKET_CATALOG.map((item) => {
              const inv = s.inventory.find((i) => i.id === item.id);
              const qtyLabel = inv && inv.qty > 0 ? ` · Stok: ${inv.qty}` : '';
              const tag =
                item.kind === 'food_inventory'
                  ? `🧺 Masuk Dapur (+${item.hungerRestore} Kenyang, +${item.healthDelta} Sehat${qtyLabel})`
                  : item.kind === 'study_book'
                    ? `📖 Langsung +${item.xpDelta} XP & 2 Kosakata Baru`
                    : `✨ Langsung +${item.mentalDelta} Mental, +${item.healthDelta} Sehat`;
              return `
                <button
                  class="choice-card"
                  data-action="buy-supermarket-item"
                  data-item="${item.id}"
                  ${s.yen < item.price ? 'disabled' : ''}
                >
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                    <span style="font-size:26px;">${item.icon}</span>
                    <strong>¥${item.price.toLocaleString('id-ID')}</strong>
                  </div>
                  <h3>${item.name}</h3>
                  <div style="font-size:11.5px;font-weight:800;color:var(--teal);margin-bottom:4px;">${item.jpName}</div>
                  <p>${item.desc}</p>
                  <div class="choice-tag">${tag}</div>
                </button>
              `;
            }).join('')}
          </div>

          <div class="modal-footer">
            <span style="font-size:12.5px;color:var(--ink-soft);">💡 Lebih hemat & bergizi daripada beli camilan terus!</span>
            <button class="btn btn-sm btn-primary" data-action="close-modal">Selesai Belanja</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderGadgetShopModal(shop: 'electronics' | 'bikeshop'): string {
    const s = this.state;
    const isElec = shop === 'electronics';
    const catalog = isElec ? ELECTRONICS_CATALOG : BIKESHOP_CATALOG;
    const ownedCount = catalog.filter((g) => s.gadgetsUnlocked.includes(g.id)).length;
    const title = isElec ? '📱 Toko Elektronik Sakura (電気屋)' : '🚲 Toko Sepeda & Olahraga (自転車屋)';
    const subtitle = isElec
      ? `Saldo: <strong>¥${s.yen.toLocaleString('id-ID')}</strong> · Dimiliki: <strong>${ownedCount}/${catalog.length} Elektronik</strong> · Memberi bonus permanen & tampil di Kamar 1K!`
      : `Saldo: <strong>¥${s.yen.toLocaleString('id-ID')}</strong> · Dimiliki: <strong>${ownedCount}/${catalog.length} Perlengkapan</strong> · Bikin jelajah 3 blok kota makin ngebut & nyaman!`;
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal">
          <div class="modal-header">
            <div>
              <h2>${title}</h2>
              <p class="modal-subtitle">${subtitle}</p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          <div class="cards-grid-2">
            ${catalog
              .map((g) => {
                const owned = s.gadgetsUnlocked.includes(g.id);
                const disabled = owned || s.yen < g.price;
                return `
                  <button
                    class="choice-card ${owned ? 'selected' : ''}"
                    data-action="buy-gadget"
                    data-gadget="${g.id}"
                    ${disabled ? 'disabled' : ''}
                  >
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                      <span style="font-size:26px;">${g.icon}</span>
                      <strong>${owned ? '✅ Dimiliki' : `¥${g.price.toLocaleString('id-ID')}`}</strong>
                    </div>
                    <h3>${g.name}</h3>
                    <div style="font-size:11.5px;font-weight:800;color:var(--teal);margin-bottom:4px;">${g.jpName}</div>
                    <p>${g.desc}</p>
                    <div class="choice-tag">${owned ? `✨ Aktif: ${g.perkTag}` : `⚡ ${g.perkTag}`}</div>
                  </button>
                `;
              })
              .join('')}
          </div>

          <div class="modal-footer">
            <span style="font-size:12.5px;color:var(--ink-soft);">
              ${isElec ? 'Rice Cooker & Mini Heater langsung tampil di Kamar 1K!' : 'Sepeda Mamachari langsung meningkatkan kecepatan jalan di seluruh peta kota!'}
            </span>
            <button class="btn btn-sm btn-primary" data-action="close-modal">Tutup Toko</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderInstantMenuShopModal(shop: 'bakery' | 'ramen' | 'bookstore'): string {
    const s = this.state;
    const meta: Record<typeof shop, { title: string; subtitle: string; footer: string; list: InstantShopItem[] }> = {
      bakery: {
        title: '🍞 Toko Roti Pan-ya (パン屋)',
        subtitle: `Saldo: <strong>¥${s.yen.toLocaleString('id-ID')}</strong> · 4 roti hangat baru keluar dari oven setiap hari!`,
        footer: 'Penjual Roti: "Irasshaimase! Semuanya dipanggang hangat pagi ini!"',
        list: BAKERY_CATALOG,
      },
      ramen: {
        title: '🍜 Kedai Ramen Sakura (ラーメン)',
        subtitle: `Saldo: <strong>¥${s.yen.toLocaleString('id-ID')}</strong> · 4 pilihan kuah ramen & gyoza panggang hangat!`,
        footer: 'Koki Ramen: "Kuah kaldu dimasak 8 jam penuh — silakan pesan semangkuk!"',
        list: RAMEN_MENU_CATALOG,
      },
      bookstore: {
        title: '📚 Toko Buku Aoyama (本屋)',
        subtitle: `Saldo: <strong>¥${s.yen.toLocaleString('id-ID')}</strong> · Buku bahasa Jepang, manga & alat tulis untuk menunjang hidup rantau.`,
        footer: 'Staf Toko Buku: "Buku kamus & manga langsung membuka kosakata baru!"',
        list: BOOKSTORE_CATALOG,
      },
    };
    const cfg = meta[shop];

    return `
      <div class="modal-backdrop">
        <div class="parchment-modal">
          <div class="modal-header">
            <div>
              <h2>${cfg.title}</h2>
              <p class="modal-subtitle">${cfg.subtitle}</p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          <div class="cards-grid-2">
            ${cfg.list
              .map((item) => {
                const perks = [
                  item.hungerDelta ? `+${item.hungerDelta} Kenyang` : '',
                  item.energyDelta ? `+${item.energyDelta} Energi` : '',
                  item.mentalDelta ? `+${item.mentalDelta} Mental` : '',
                  item.healthDelta ? `+${item.healthDelta} Sehat` : '',
                  item.xpDelta ? `+${item.xpDelta} XP` : '',
                  item.unlockWords ? `+${item.unlockWords} Kata Baru` : '',
                ]
                  .filter(Boolean)
                  .join(' · ');
                return `
                  <button
                    class="choice-card"
                    data-action="buy-instant-item"
                    data-shop="${shop}"
                    data-item="${item.id}"
                    ${s.yen < item.price ? 'disabled' : ''}
                  >
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                      <span style="font-size:26px;">${item.icon}</span>
                      <strong>¥${item.price.toLocaleString('id-ID')}</strong>
                    </div>
                    <h3>${item.name}</h3>
                    <div style="font-size:11.5px;font-weight:800;color:var(--teal);margin-bottom:4px;">${item.jpName}</div>
                    <p>${item.desc}</p>
                    <div class="choice-tag">${perks}</div>
                  </button>
                `;
              })
              .join('')}
          </div>

          <div class="modal-footer">
            <span style="font-size:12.5px;color:var(--ink-soft);">${cfg.footer}</span>
            <button class="btn btn-sm btn-primary" data-action="close-modal">Tutup</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderPhoneModal(): string {
    const s = this.state;
    s.messages.forEach((m) => (m.unread = false));
    saveGame(s);

    return `
      <div class="modal-backdrop">
        <div class="parchment-modal">
          <div class="modal-header">
            <div>
              <h2>📱 Ponsel ${s.playerName}</h2>
              <p class="modal-subtitle">Pesan masuk, grup teman, telepon keluarga, kirim uang (仕送り), dan kode save.</p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
            <button class="btn btn-sage btn-sm" data-action="call-home" ${s.calledHomeToday ? 'disabled' : ''}>
              📞 ${s.calledHomeToday ? 'Sudah telepon Ibu hari ini' : 'Telepon Ibu (+18 Mental & Relasi)'}
            </button>
            <button class="btn btn-primary btn-sm" data-action="remit-home" ${s.yen < 3000 ? 'disabled' : ''}>
              💌 Kirim ¥3.000 ke Ibu (仕送り)
            </button>
            <button class="btn btn-sm" data-action="copy-save-code">🔑 Salin Kode Save</button>
            <button class="btn btn-sm" data-action="open-import-modal">📥 Muat Kode</button>
          </div>

          <div>
            ${s.messages
              .map(
                (msg) => `
                <div class="msg-item">
                  <div class="msg-meta">
                    <span>${msg.sender} · ${msg.role}</span>
                    <span>Hari ${msg.day}</span>
                  </div>
                  <div style="font-size:14px;line-height:1.5;">
                    ${msg.jpId ? formatSentenceWithVocab(s, msg.text, [msg.jpId]) : msg.text}
                  </div>
                  ${
                    msg.repliedText
                      ? `<div class="msg-replied-bubble">💬 ${msg.repliedText}</div>`
                      : msg.replyChoices && msg.replyChoices.length > 0
                        ? `<div class="msg-reply-row">
                            ${msg.replyChoices
                              .map(
                                (rc, idx) => `
                                <button class="btn btn-sm btn-sage" data-action="reply-chat" data-msg-id="${msg.id}" data-reply-idx="${idx}">
                                  ${rc.label}
                                </button>
                              `
                              )
                              .join('')}
                          </div>`
                        : ''
                  }
                </div>
              `
              )
              .join('')}
          </div>

          <div class="modal-footer">
            <button
              class="btn btn-sm"
              style="${this.confirmResetPending ? 'background:#fde4d4;border-color:var(--coral);color:#8f2d1b;' : 'color:var(--coral);'}"
              data-action="reset-game-inline"
            >
              ${this.confirmResetPending ? '⚠️ Ketuk lagi — progres akan hilang' : '🗑️ Mulai Ulang dari Hari 1'}
            </button>
            <button class="btn btn-sm btn-primary" data-action="close-modal">Tutup Ponsel</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderVocabModal(): string {
    const s = this.state;
    const lang = getLanguageLevel(s.stats.bahasaXp);
    const masteredCount = getMasteredVocabCount(s);
    const needReviewIds = getNeedsReviewVocabIds(s);
    const activeStage = getActiveScriptStage(s);
    const stageDeckIds = JP_VOCAB_LIST.filter(
      (v) => getVocabScript(v) === activeStage && !isVocabMastered(s, v.id)
    ).map((v) => v.id);
    const masteredIds = JP_VOCAB_LIST.filter((v) => isVocabMastered(s, v.id)).map((v) => v.id);

    const filteredList = JP_VOCAB_LIST.filter((v) => {
      const script = getVocabScript(v);
      const mastered = isVocabMastered(s, v.id);
      if (this.vocabFilter === 'hiragana') return script === 'hiragana';
      if (this.vocabFilter === 'katakana') return script === 'katakana';
      if (this.vocabFilter === 'kanji') return script === 'kanji';
      if (this.vocabFilter === 'learning') return s.learnedVocab.includes(v.id) && !mastered;
      if (this.vocabFilter === 'mastered') return mastered;
      return true;
    });

    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:670px;">
          <div class="modal-header">
            <div>
              <h2>📖 Belajar Bahasa, Aksara & Flashcard</h2>
              <p class="modal-subtitle">
                ${lang.title} · Tercatat: <strong>${s.learnedVocab.length}/${JP_VOCAB_LIST.length}</strong> · ✓ Hafal: <strong>${masteredCount}</strong>
              </p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          <div class="progress-bar-wrap" style="margin-bottom:10px;">
            <div class="progress-bar-fill" style="width:${lang.progressPct}%"></div>
          </div>

          <div class="map-filter-bar" style="margin-bottom:12px;">
            <button class="btn btn-sm ${this.vocabTab === 'curriculum' ? 'btn-primary' : ''}" data-action="vocab-tab" data-tab="curriculum">
              🔤 Kurikulum Aksara (Hiragana→Katakana→Kanji)
            </button>
            <button class="btn btn-sm ${this.vocabTab === 'flashcards' ? 'btn-primary' : ''}" data-action="vocab-tab" data-tab="flashcards">
              🃏 Flashcard Review (${needReviewIds.length} Aktif)
            </button>
            <button class="btn btn-sm ${this.vocabTab === 'catalog' ? 'btn-primary' : ''}" data-action="vocab-tab" data-tab="catalog">
              📚 Kamus (${s.learnedVocab.length}/${JP_VOCAB_LIST.length})
            </button>
          </div>

          ${
            this.vocabTab === 'curriculum'
              ? `
                <div class="jp-dialogue-box" style="margin-bottom:12px;background:#fff8e8;border-color:var(--gold);font-size:13px;line-height:1.5;">
                  <strong>🎯 Jalur Belajar Berjenjang:</strong> Kuasai <strong>1. Hiragana (ひらがな)</strong> terlebih dahulu, lalu buka <strong>2. Katakana (カタカナ)</strong>, dan terakhir <strong>3. Kanji Dasar (漢字)</strong>. Setiap pelajaran juga membuka kosakata baru untuk direview di Flashcard!
                </div>
                <div class="script-track-list">
                  ${SCRIPT_STAGE_META.map((meta) => {
                    const unlocked = isScriptStageUnlocked(s, meta.stage);
                    const stats = getStageLessonStats(s, meta.stage);
                    const lessons = getLessonsByStage(meta.stage);
                    const doneList =
                      meta.stage === 'hiragana'
                        ? s.scriptProgress.hiraganaLessonsDone
                        : meta.stage === 'katakana'
                          ? s.scriptProgress.katakanaLessonsDone
                          : s.scriptProgress.kanjiLessonsDone;
                    return `
                      <div class="script-stage-card ${unlocked ? '' : 'locked'} ${stats.completed ? 'completed' : ''}">
                        <div class="script-stage-head">
                          <div style="display:flex;align-items:center;gap:10px;">
                            <span class="script-stage-icon">${unlocked ? meta.icon : '🔒'}</span>
                            <div>
                              <div style="font-size:15px;font-weight:900;">${meta.title} <span style="color:var(--teal);font-weight:800;">(${meta.jpLabel})</span></div>
                              <div style="font-size:12px;color:var(--ink-soft);">${meta.shortDesc}</div>
                            </div>
                          </div>
                          <span class="gv-badge ${stats.completed ? 'mastered' : unlocked ? 'learning' : ''}">
                            ${stats.completed ? '✅ LULUS' : unlocked ? `${stats.done}/${stats.total} Pelajaran` : '🔒 Terkunci'}
                          </span>
                        </div>
                        ${
                          unlocked
                            ? `
                              <div class="script-lesson-row">
                                ${lessons
                                  .map((lesson) => {
                                    const done = doneList.includes(lesson.id);
                                    return `
                                      <button
                                        class="btn btn-sm ${done ? 'btn-sage' : 'btn-primary'}"
                                        data-action="start-script-lesson"
                                        data-lesson-id="${lesson.id}"
                                        style="justify-content:space-between;text-align:left;padding:8px 11px;"
                                      >
                                        <span>${done ? '✅' : '▶'} <strong>${lesson.title}</strong><br/><small style="opacity:0.85;">${lesson.subtitle}</small></span>
                                        <span style="font-size:11px;font-weight:900;">${done ? 'Ulangi' : `+${lesson.rewardXp} XP`}</span>
                                      </button>
                                    `;
                                  })
                                  .join('')}
                              </div>
                            `
                            : `<div style="margin-top:8px;font-size:12px;font-weight:800;color:var(--coral);">🔒 ${meta.unlockRule}</div>`
                        }
                      </div>
                    `;
                  }).join('')}
                </div>
              `
              : this.vocabTab === 'flashcards'
                ? `
                  <div class="jp-dialogue-box" style="margin-bottom:12px;background:#eef8ec;border-color:var(--sage);font-size:13px;line-height:1.55;">
                    <strong>🗣️ Cara Kerja Kosakata Bertahap:</strong> Setiap interaksi kota/NPC mengenalkan <strong>2 kata baru dengan arti di dalam kurung</strong> agar mudah dibaca. Setelah muncul <strong>3×</strong> atau kamu tandai <strong>✅ Sudah Ingat</strong> di Flashcard di bawah, <strong>arti dalam kurung akan hilang otomatis</strong> dan interaksi berikutnya pindah ke kata baru!
                  </div>

                  <div class="cards-grid-2">
                    <button class="choice-card" data-action="open-flashcard-review" data-deck="recent" ${s.recentVocabIds.length === 0 ? 'disabled' : ''}>
                      <div class="choice-card-icon">🆕</div>
                      <h3>2 Kata Interaksi Terakhir</h3>
                      <p>Review cepat 2 kata yang baru saja muncul dalam percakapan atau toko terakhir.</p>
                      <div class="choice-tag">${s.recentVocabIds.map((id) => JP_VOCAB[id]?.jp).filter(Boolean).join(' · ') || 'Belum ada'}</div>
                    </button>

                    <button class="choice-card" data-action="open-flashcard-review" data-deck="learning" ${needReviewIds.length === 0 ? 'disabled' : ''}>
                      <div class="choice-card-icon">⏳</div>
                      <h3>Perlu Review (${needReviewIds.length} Kata)</h3>
                      <p>Kata yang artinya masih tampil dalam kurung — balik kartu & tandai ingat untuk lulus!</p>
                      <div class="choice-tag">Maks 6 kartu per sesi · +7 XP/kata</div>
                    </button>

                    <button class="choice-card" data-action="open-flashcard-review" data-deck="stage" ${stageDeckIds.length === 0 ? 'disabled' : ''}>
                      <div class="choice-card-icon">${activeStage === 'hiragana' ? 'あ' : activeStage === 'katakana' ? 'ア' : '漢'}</div>
                      <h3>Deck Tahap Aktif (${getScriptLabel(activeStage)})</h3>
                      <p>Latihan kosakata sesuai tahap aksara yang sedang kamu pelajari saat ini.</p>
                      <div class="choice-tag">${stageDeckIds.length} kata tersedia di tahap ini</div>
                    </button>

                    <button class="choice-card" data-action="open-flashcard-review" data-deck="mastered" ${masteredIds.length === 0 ? 'disabled' : ''}>
                      <div class="choice-card-icon">✅</div>
                      <h3>Ulangi Kata Sudah Hafal (${masteredIds.length})</h3>
                      <p>Segarkan ingatanmu pada kata yang artinya sudah disembunyikan di percakapan.</p>
                      <div class="choice-tag">Bisa ditandai lupa lagi bila perlu bantuan arti</div>
                    </button>
                  </div>

                  <div class="modal-footer" style="margin-top:12px;">
                    <span style="font-size:12px;color:var(--ink-soft);">Ingin tantangan kuis pilihan ganda berhadiah ekstra?</span>
                    <button class="btn btn-sm btn-primary" data-action="start-flashcard">🧠 Kuis Cepat 3 Soal (+XP)</button>
                  </div>
                `
                : `
                  <div class="map-filter-bar" style="margin-bottom:8px;">
                    <button class="btn btn-sm ${this.vocabFilter === 'all' ? 'btn-primary' : ''}" data-action="vocab-filter" data-filter="all">Semua (${JP_VOCAB_LIST.length})</button>
                    <button class="btn btn-sm ${this.vocabFilter === 'hiragana' ? 'btn-primary' : ''}" data-action="vocab-filter" data-filter="hiragana">あ Hiragana</button>
                    <button class="btn btn-sm ${this.vocabFilter === 'katakana' ? 'btn-primary' : ''}" data-action="vocab-filter" data-filter="katakana">ア Katakana</button>
                    <button class="btn btn-sm ${this.vocabFilter === 'kanji' ? 'btn-primary' : ''}" data-action="vocab-filter" data-filter="kanji">漢 Kanji</button>
                    <button class="btn btn-sm ${this.vocabFilter === 'learning' ? 'btn-primary' : ''}" data-action="vocab-filter" data-filter="learning">⏳ Belajar</button>
                    <button class="btn btn-sm ${this.vocabFilter === 'mastered' ? 'btn-primary' : ''}" data-action="vocab-filter" data-filter="mastered">✓ Hafal (${masteredCount})</button>
                  </div>

                  <div class="vocab-grid">
                    ${filteredList
                      .map((v) => {
                        const known = isVocabUnderstood(s, v.id);
                        const mastered = isVocabMastered(s, v.id);
                        const exp = getVocabExposure(s, v.id);
                        const scriptLbl = getScriptLabel(getVocabScript(v));
                        return `
                          <div class="vocab-note ${known ? '' : 'locked'} ${mastered ? 'mastered' : ''}">
                            <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                              <span class="vocab-note-cat">${scriptLbl} · ${v.category}</span>
                              ${
                                mastered
                                  ? `<span class="gv-badge mastered" style="font-size:10px;padding:1px 6px;">✓ Hafal</span>`
                                  : known
                                    ? `<span class="gv-badge learning" style="font-size:10px;padding:1px 6px;">${Math.min(exp.exposures, MASTERY_EXPOSURE_THRESHOLD)}/${MASTERY_EXPOSURE_THRESHOLD}</span>`
                                    : ''
                              }
                            </div>
                            <div class="jp-kanji">${v.jp}</div>
                            ${
                              known
                                ? `<div style="font-size:12.5px;font-weight:800;color:var(--sage);">${v.romaji}</div>
                                   <div style="font-size:12.5px;color:var(--ink-soft);margin-top:2px;">${v.meaning}</div>
                                   <div style="margin-top:6px;display:flex;gap:6px;align-items:center;">
                                     <button class="btn-speak" data-action="speak-jp" data-speak="${v.jp.replace(/"/g, '')}" title="Dengar pelafalan ${v.romaji}">🔊</button>
                                     <button class="btn btn-sm" style="padding:2px 8px;font-size:11px;" data-action="open-flashcard-review" data-vocab-ids="${v.id}">🃏 Review</button>
                                   </div>`
                                : `<div style="font-size:12px;color:var(--ink-soft);font-style:italic;">Belum ditemui — akan muncul perlahan 2 kata tiap interaksi atau kursus aksara.</div>`
                            }
                          </div>
                        `;
                      })
                      .join('')}
                  </div>
                `
          }
        </div>
      </div>
    `;
  }

  private renderDiaryModal(): string {
    const s = this.state;
    const rank = getCareerRankInfo(s.path, s.workCount);
    const mentorName = s.path === 'freelance' ? 'Ibu Tanaka (Klien)' : 'Senpai Sato (Gudang)';
    const unlockedMilestones = getUnlockedMilestones(s);
    const goalDef = LIFE_GOAL_DEFS.find((g) => g.id === s.lifeGoal) ?? LIFE_GOAL_DEFS[0];
    const goalDone = isLifeGoalCompleted(s);
    const readyBondsCount = getAvailableBondEvents(s).length;
    const isGoals = this.diaryTab === 'goals';
    const isCats = this.diaryTab === 'cats';
    const isMilestones = this.diaryTab === 'milestones';
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:640px;">
          <div class="modal-header">
            <div>
              <h2>📔 Jurnal, Relasi & Prestasi ${s.playerName}</h2>
              <p class="modal-subtitle">
                Hari ${s.day} · 🏆 ${unlockedMilestones.length}/${MILESTONE_DEFS.length} Prestasi · 🐾 ${s.catsFound.length}/4 Kucing · Rank ${rank.rank}
              </p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          <div class="map-filter-bar">
            <button class="btn btn-sm ${isGoals ? 'btn-primary' : ''}" data-action="diary-tab" data-tab="goals">
              🎯 Misi & Relasi ${readyBondsCount > 0 ? `(❗${readyBondsCount})` : ''}
            </button>
            <button class="btn btn-sm ${this.diaryTab === 'notes' ? 'btn-primary' : ''}" data-action="diary-tab" data-tab="notes">
              📔 Catatan (${s.diaryEntries.length})
            </button>
            <button class="btn btn-sm ${isMilestones ? 'btn-primary' : ''}" data-action="diary-tab" data-tab="milestones">
              🏆 Prestasi (${unlockedMilestones.length}/${MILESTONE_DEFS.length})
            </button>
            <button class="btn btn-sm ${isCats ? 'btn-primary' : ''}" data-action="diary-tab" data-tab="cats">
              🐾 Kucing (${s.catsFound.length}/4)
            </button>
          </div>

          ${
            isGoals
              ? `
                <div class="jp-dialogue-box" style="margin-bottom:10px;background:${goalDone ? '#eef8ec' : '#fff8e8'};border-color:${goalDone ? 'var(--sage)' : 'var(--gold)'};">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                    <strong>${goalDef.icon} Impian Rantau: ${goalDef.title} (${goalDef.jpStamp})</strong>
                    <span style="font-size:12px;font-weight:900;color:${goalDone ? 'var(--sage)' : 'var(--teal)'};">${goalDone ? '✅ TERCAPAI!' : '🎯 Target Utama'}</span>
                  </div>
                  <div style="font-size:12px;color:var(--ink-soft);margin-top:3px;">${goalDef.targetText} · Bonus: <em>${goalDef.perkText}</em></div>
                </div>

                <h3 style="margin:6px 0 6px;font-size:14.5px;">🤝 Lingkaran Relasi (6 NPC Utama)</h3>
                <div class="bond-grid" style="margin-bottom:10px;">
                  ${(
                    [
                      { id: 'kenji', icon: '🧑🏻', label: 'Kenji (Tetangga)' },
                      { id: 'mentor', icon: s.path === 'freelance' ? '👩🏻' : '👨🏻', label: mentorName },
                      { id: 'ibu', icon: '❤️', label: 'Ibu (Indonesia)' },
                      { id: 'hana', icon: '👵🏻', label: 'Obaachan Hana' },
                      { id: 'dimas', icon: '🇮🇩', label: 'Mas Dimas (Senior)' },
                      { id: 'rina', icon: '👩🏻‍🎨', label: 'Rina (Desainer)' },
                    ] as const
                  )
                    .map((npc) => {
                      const val = s.bonds[npc.id];
                      const readyEv = getNpcAvailableBondEvent(s, npc.id);
                      return `
                        <div class="bond-card">
                          <div class="bond-head"><span>${npc.icon} ${npc.label}</span><small>${getBondLabel(val)}</small></div>
                          <div class="progress-bar-wrap" style="height:7px;"><div class="progress-bar-fill" style="width:${val}%"></div></div>
                          ${
                            readyEv
                              ? `<button class="btn btn-sm bond-event-btn" data-action="open-bond-event" data-bond-id="${readyEv.id}">
                                  ❗ Buka Cerita Lv.${readyEv.bondTier ?? 2}
                                </button>`
                              : ''
                          }
                        </div>
                      `;
                    })
                    .join('')}
                </div>

                <h3 style="margin:6px 0 6px;font-size:14.5px;">📋 Daftar Misi Bab 1</h3>
                <div class="jp-dialogue-box" style="padding:9px 12px;font-size:13px;line-height:1.65;">
                  <div>${s.scriptProgress.hiraganaDone ? '✅' : '⬜'} <strong>Tahap 1:</strong> Lulus <strong>Hiragana</strong> (${s.scriptProgress.hiraganaLessonsDone.length}/3) · ${s.scriptProgress.katakanaDone ? '✅' : s.scriptProgress.hiraganaDone ? '⬜' : '🔒'} <strong>Katakana</strong> (${s.scriptProgress.katakanaLessonsDone.length}/3) · ${s.scriptProgress.kanjiDone ? '✅' : s.scriptProgress.katakanaDone ? '⬜' : '🔒'} <strong>Kanji</strong> (${s.scriptProgress.kanjiLessonsDone.length}/3)</div>
                  <div>${s.registeredAddress ? '✅' : '⬜'} Daftar Domisili (住民票) di <strong>Balai Kota</strong> · ${s.hasIcCard ? '✅' : '⬜'} Kartu IC (切符) di <strong>Stasiun</strong></div>
                  <div>${s.learnedVocab.length >= 25 ? '✅' : '⬜'} 25+ Kosakata Jepang (${s.learnedVocab.length}/25) · ${s.totalRemittedYen >= 3000 ? '✅' : '⬜'} Kirim 仕送り ¥3.000 ke Ibu</div>
                  <div>${s.bonds.kenji >= 45 ? '✅' : '⬜'} Akrab dengan Kenji (${s.bonds.kenji}/45) · ${rank.rank >= 2 ? '✅' : '⬜'} Rank 2 Karier (${s.workCount}/3 kerja)</div>
                </div>
              `
              : isMilestones
                ? `
                <div class="jp-dialogue-box" style="margin-bottom:10px;background:${goalDone ? '#eef8ec' : '#fff8e8'};border-color:${goalDone ? 'var(--sage)' : 'var(--gold)'};">
                  <strong>${goalDef.icon} Impian Rantau: ${goalDef.title} (${goalDef.jpStamp})</strong>
                  <span style="float:right;font-size:12px;font-weight:900;color:${goalDone ? 'var(--sage)' : 'var(--teal)'};">${goalDone ? '✅ TERCAPAI!' : '🎯 Target'}</span>
                  <div style="font-size:12.5px;color:var(--ink-soft);margin-top:4px;">${goalDef.targetText}</div>
                </div>
                <div class="cat-album-grid">
                  ${MILESTONE_DEFS.map((m) => {
                    const done = unlockedMilestones.includes(m.id);
                    return `
                      <div class="cat-card ${done ? '' : 'locked'}">
                        <div class="cat-swatch" style="background:${done ? '#ffe6a3' : '#e0d5c3'};font-size:22px;">
                          ${done ? m.icon : '🔒'}
                        </div>
                        <div style="flex:1;min-width:0;">
                          <div style="font-size:13.5px;font-weight:900;">
                            ${done ? '✅ ' : ''}${m.title}
                          </div>
                          <div style="font-size:11.5px;color:var(--teal);font-weight:800;margin-top:2px;">
                            ${m.jpTitle}
                          </div>
                          <p style="margin:4px 0 0;font-size:12px;line-height:1.4;color:var(--ink-soft);">
                            ${m.desc}
                          </p>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              `
                : isCats
                  ? `
                  <p style="font-size:13px;color:var(--ink-soft);margin:0 0 8px;">
                    Temui dan elus ke-4 kucing ramah di Lingkungan Sakura untuk melengkapi <strong>ねこアルバム</strong> dan meraih bonus +15 Mental!
                  </p>
                  <div class="cat-album-grid">
                    ${SAKURA_CAT_LIST.map((cat) => {
                      const found = s.catsFound.includes(cat.id);
                      return `
                        <div class="cat-card ${found ? '' : 'locked'}">
                          <div class="cat-swatch" style="background:${found ? cat.coatColor : '#d9ccb6'};">
                            ${found ? '🐈' : '❓'}
                          </div>
                          <div style="flex:1;min-width:0;">
                            <div style="font-size:14px;font-weight:900;">
                              ${found ? `${cat.name} · ${cat.jpName}` : `??? (${cat.name})`}
                            </div>
                            <div style="font-size:12px;color:var(--teal);font-weight:800;margin-top:2px;">
                              📍 ${cat.spot}
                            </div>
                            <p style="margin:5px 0 0;font-size:12.5px;line-height:1.45;color:var(--ink-soft);">
                              ${found ? cat.bio : 'Belum ditemui — coba cari lewat 🗺️ Peta (tab Santai & Kucing) lalu sapa ia!'}
                            </p>
                          </div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                `
                  : `
                  <div class="diary-list">
                    ${s.diaryEntries
                      .map(
                        (entry) => `
                        <div class="diary-entry">
                          <div class="diary-head">
                            <strong>${entry.icon} ${entry.title}</strong>
                            <span class="diary-day-pill">Hari ${entry.day}</span>
                          </div>
                          <p style="margin:0;font-size:13.5px;line-height:1.5;color:var(--ink-soft);">${entry.note}</p>
                        </div>
                      `
                      )
                      .join('')}
                  </div>
                `
          }

          <div class="modal-footer">
            <span style="font-size:12px;color:var(--ink-soft);">
              ${
                isGoals
                  ? 'Semua target Bab 1 & cerita relasi NPC ada di sini. Tagihan & dekorasi ada di 📌 Papan Kamar.'
                  : isMilestones
                    ? 'Kumpulkan 10 stempel prestasi & wujudkan Impian Rantau untuk Ending spesial!'
                    : isCats
                      ? 'Kucing Sakura bisa langsung dikunjungi lewat 🗺️ Peta → Santai & Kucing.'
                      : 'Setiap momen penting, promosi karier, & side story tercatat otomatis di sini.'
              }
            </span>
            <button class="btn btn-sm btn-primary" data-action="close-modal">Tutup Jurnal</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderCodeImportModal(): string {
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:480px;">
          <div class="modal-header">
            <div>
              <h2>🔑 Muat Kode Save</h2>
              <p class="modal-subtitle">Tempel kode simpanan dari perangkat lain untuk melanjutkan perjalananmu.</p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>
          <textarea id="save-code-input" rows="4" style="width:100%;border:2px solid var(--ink);border-radius:12px;padding:10px;font-family:monospace;font-size:12px;background:#fffdf6;"></textarea>
          <div class="modal-footer">
            <button class="btn btn-sm" data-action="close-modal">Batal</button>
            <button class="btn btn-primary" data-action="submit-save-code">Muat Progres</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderEndingModal(): string {
    const s = this.state;
    const lang = getLanguageLevel(s.stats.bahasaXp);
    const rank = getCareerRankInfo(s.path, s.workCount);
    const milestones = getUnlockedMilestones(s);
    const masteredVocab = getMasteredVocabCount(s);
    const goalDef = LIFE_GOAL_DEFS.find((g) => g.id === s.lifeGoal) ?? LIFE_GOAL_DEFS[0];

    const npcRanks = [
      { label: '🧑🏻 Kenji', score: s.bonds.kenji },
      { label: '🇮🇩 Mas Dimas', score: s.bonds.dimas },
      { label: '👩🏻‍🎨 Rina', score: s.bonds.rina },
      { label: '👵🏻 Obaachan Hana', score: s.bonds.hana },
      { label: s.path === 'freelance' ? '👩🏻 Ibu Tanaka' : '👨🏻 Senpai Sato', score: s.bonds.mentor },
    ].sort((a, b) => b.score - a.score);
    const topNpc = npcRanks[0];

    const allScriptsDone = Boolean(
      s.scriptProgress.hiraganaDone && s.scriptProgress.katakanaDone && s.scriptProgress.kanjiDone
    );
    const flagMemories = (s.storyFlags ?? [])
      .map((f) => STORY_FLAG_LABELS[f])
      .filter(Boolean)
      .slice(0, 6);

    const goalEpilogue =
      s.lifeGoal === 'keluarga'
        ? `Kamu memenuhi janji kepada Ibu di Indonesia dengan mengirim total ¥${s.totalRemittedYen.toLocaleString('id-ID')} (仕送り) dan selalu meluangkan waktu menelepon di sela kesibukan Tokyo. Air mata haru dan doa Ibu menjadi mahkota terindah perjalananmu.`
        : s.lifeGoal === 'bahasa'
          ? `Dari yang tadinya kebingungan di depan rak konbini, kini kamu menguasai ${s.learnedVocab.length} kosakata Jepang (${masteredVocab} sudah hafal tanpa arti!), resmi tercatat sebagai warga Sakura, dan akrab dengan warga sekitar!`
          : `Kamu menembus Rank 3 (${rank.label}), menyulap Kamar 1K menjadi hunian penuh kehangatan, dan mengamankan tabungan ¥${s.yen.toLocaleString('id-ID')} — fondasi kokoh menuju apartemen lebih luas di Bab 2!`;

    const info =
      s.endingReached === 'rumah_kedua'
        ? {
            icon: '🌸🏠',
            title: 'Secret Ending: Rumah Kedua di Lingkungan Sakura!',
            body: `Pencapaian sempurna! Di Hari ${s.day}, kamu resmi terdaftar sebagai warga Sakura (住民票 & 保険証), menguasai ${lang.title}, menabung ¥${s.yen.toLocaleString('id-ID')}, dan telah mengirim ¥${s.totalRemittedYen.toLocaleString('id-ID')} ke Ibu di Indonesia. ${topNpc.label} beserta seluruh warga Sakura menyambutmu hangat—Jepang bukan lagi negeri asing, melainkan rumah kedua yang penuh harapan!`,
          }
        : s.endingReached === 'impian_tercapai'
          ? {
              icon: '✨',
              title: `Ending Spesial Impian: ${goalDef.title} Terwujud!`,
              body: goalEpilogue,
            }
          : s.endingReached === 'bintang_karier'
            ? {
                icon: '🌟',
                title: `Ending Spesial Karier: Bintang Baru (${rank.label})!`,
                body: `Dedikasimu luar biasa! Kamu menembus Rank 3 (${rank.jpTitle}) dengan ${s.workCount}× pekerjaan selesai dan tabungan ¥${s.yen.toLocaleString('id-ID')}. ${
                  s.path === 'freelance'
                    ? 'Ibu Tanaka dan pemilik Toko Buku Aoyama resmi merekomendasikan studio desainmu ke seluruh pertokoan Sakura!'
                    : 'Senpai Sato resmi menawarimu kontrak tetap (正社員) sebagai Koordinator Shift di Gudang Logistik!'
                }`,
              }
            : s.endingReached === 'mandiri'
              ? {
                  icon: '🌸',
                  title: 'Ending 1: Mandiri di Negeri Sakura (Bab 1 Tuntas!)',
                  body: `Luar biasa! Di akhir minggu kedua, kamu sudah mencapai ${lang.title} dengan tabungan ¥${s.yen.toLocaleString('id-ID')}${s.totalRemittedYen > 0 ? ` dan bahkan sudah mengirim ¥${s.totalRemittedYen.toLocaleString('id-ID')} ke Ibu di Indonesia` : ''}. ${topNpc.label} dan mentor kerjamu kini percaya penuh padamu—kamu siap melangkah ke Bab 2!`,
                }
              : s.endingReached === 'pulang_modal'
                ? {
                    icon: '✈️',
                    title: 'Ending 2: Bertahan & Membawa Pengalaman Berharga',
                    body: `Dua minggu pertama yang berat berhasil kamu lalui! Meski bahasa Jepangmu (${lang.title}) masih terus berkembang dan saldo tersisa ¥${s.yen.toLocaleString('id-ID')}, kamu telah membuktikan mampu bertahan hidup di negeri asing.`,
                  }
                : {
                    icon: '🌧️',
                    title: 'Ending 3: Pulang Lebih Awal untuk Mengisi Ulang Tenaga',
                    body: 'Tekanan biaya sewa atau kelelahan mental membuat langkah pertama kali ini harus terhenti sementara. Merantau memang tidak mudah—tapi semua kosakata dan pengalamanmu tetap menjadi bekal berharga.',
                  };

    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:620px;">
          <div class="modal-header">
            <h2>${info.icon} ${info.title}</h2>
          </div>
          <p style="font-size:15px;line-height:1.6;">${info.body}</p>

          ${
            allScriptsDone
              ? `<div class="rank-banner">🎓 <strong>Penghargaan Bahasa Istimewa:</strong> Kamu menaklukkan seluruh 3 aksara (Hiragana, Katakana & Kanji Dasar) dalam 14 hari pertama merantau!</div>`
              : ''
          }

          <div class="jp-dialogue-box">
            <strong>📋 Rapor Kenangan Perantau (${s.path === 'pekerja' ? 'Jalur Pekerja' : 'Jalur Freelance'} · ${goalDef.icon} ${goalDef.title}):</strong>
            <div style="margin-top:6px;font-size:13px;display:flex;flex-wrap:wrap;gap:10px;">
              <span>📅 Hari ${s.day}</span>
              <span>💴 ¥${s.yen.toLocaleString('id-ID')}</span>
              <span>💌 Kirim: ¥${s.totalRemittedYen.toLocaleString('id-ID')}</span>
              <span>📖 ${s.learnedVocab.length}/${JP_VOCAB_LIST.length} Kata (✓ ${masteredVocab} Hafal)</span>
              <span>🔤 ${s.scriptProgress.hiraganaDone ? '✅' : '⬜'}Hira · ${s.scriptProgress.katakanaDone ? '✅' : '⬜'}Kata · ${s.scriptProgress.kanjiDone ? '✅' : '⬜'}Kanji</span>
              <span>🏆 ${milestones.length}/${MILESTONE_DEFS.length} Prestasi</span>
              <span>🤝 Terakrab: ${topNpc.label} (${getBondLabel(topNpc.score)})</span>
            </div>
          </div>

          ${
            flagMemories.length > 0
              ? `<div class="jp-dialogue-box" style="background:#fffaf0;border-color:var(--gold);margin-top:8px;">
                  <strong>✨ Jejak Pilihan & Kenanganmu di Sakura:</strong>
                  <div style="margin-top:5px;font-size:12.5px;line-height:1.65;">
                    ${flagMemories.map((txt) => `<div>• ${txt}</div>`).join('')}
                  </div>
                </div>`
              : ''
          }

          <div class="modal-footer">
            <button class="btn btn-sage" data-action="continue-sandbox">🌟 Lanjut Mode Santai Pasca-Bab 1</button>
            <button class="btn btn-primary" data-action="reset-game">🔄 Main Ulang (Coba Jalur & Impian Lain)</button>
          </div>
        </div>
      </div>
    `;
  }

  private bindEvents(): void {
    this.root.querySelectorAll<HTMLElement>('[data-action]').forEach((el) => {
      el.onclick = (e) => {
        e.stopPropagation();
        const action = el.dataset.action;
        if (!action) return;
        this.handleAction(action, el);
      };
    });
  }

  private handleAction(action: string, el: HTMLElement): void {
    const s = this.state;

    switch (action) {
      case 'pet-cat': {
        cozyAudio.playSuccess();
        const purrs = [
          'Nyaa~ 🐾 Si kucing oren mendengkur hangat di pagar balkon!',
          'Mrrp~ 🧡 Kucing tetangga ini kelihatan suka denganmu!',
          'Nyaa~ ☀️ "Ganbatte ne!" kata si kucing (kira-kira begitu).',
        ];
        this.showToast(purrs[Math.floor(Math.random() * purrs.length)]);
        break;
      }
      case 'toggle-sound': {
        s.soundEnabled = !s.soundEnabled;
        cozyAudio.enabled = s.soundEnabled;
        cozyAudio.playTap();
        saveGame(s);
        this.render();
        break;
      }
      case 'toggle-bgm': {
        s.bgmEnabled = !s.bgmEnabled;
        cozyAudio.setBgmEnabled(s.bgmEnabled);
        cozyAudio.playTap();
        saveGame(s);
        this.showToast(s.bgmEnabled ? '🎵 Musik Latar Cozy Lo-Fi dinyalakan' : '🎶 Musik Latar dimatikan');
        this.render();
        break;
      }
      case 'start-new': {
        cozyAudio.playTap();
        const fresh = createInitialState();
        fresh.screen = 'intro';
        fresh.soundEnabled = s.soundEnabled;
        fresh.bgmEnabled = s.bgmEnabled;
        this.activeModal = null;
        this.callbacks.onStateReplaced(fresh);
        break;
      }
      case 'continue-save': {
        cozyAudio.playTap();
        const loaded = loadGame();
        if (loaded) {
          loaded.screen = loaded.path === 'belum_pilih' ? 'path_select' : 'playing';
          this.activeModal = null;
          this.callbacks.onStateReplaced(loaded);
        }
        break;
      }
      case 'next-intro': {
        cozyAudio.playTap();
        if (s.introSlide < INTRO_SLIDES.length - 1) {
          s.introSlide += 1;
        } else {
          s.screen = 'path_select';
        }
        this.render();
        break;
      }
      case 'skip-intro': {
        cozyAudio.playTap();
        s.screen = 'path_select';
        this.render();
        break;
      }
      case 'pick-path': {
        cozyAudio.playTap();
        const p = el.dataset.path as CareerPath;
        if (p === 'pekerja' || p === 'freelance') {
          this.selectedPathDraft = p;
          this.render();
        }
        break;
      }
      case 'pick-goal': {
        cozyAudio.playTap();
        const g = el.dataset.goal as LifeGoal;
        if (g === 'keluarga' || g === 'bahasa' || g === 'mandiri') {
          this.selectedGoalDraft = g;
          this.render();
        }
        break;
      }
      case 'confirm-path': {
        const chosenPath = this.selectedPathDraft === 'belum_pilih' ? 'pekerja' : this.selectedPathDraft;
        cozyAudio.playSuccess();
        s.path = chosenPath;
        s.lifeGoal = this.selectedGoalDraft;
        s.screen = 'playing';
        const goalDef = LIFE_GOAL_DEFS.find((g) => g.id === s.lifeGoal) ?? LIFE_GOAL_DEFS[0];
        learnVocab(s, 'shinjin');
        learnVocab(s, 'yume');
        addDiaryEntry(s, {
          icon: s.path === 'pekerja' ? '📦' : '💻',
          title: `${s.path === 'pekerja' ? 'Jalur Pekerja' : 'Jalur Freelance'} · Impian: ${goalDef.title}`,
          note:
            (s.path === 'pekerja'
              ? 'Memulai perjalanan sebagai pemagang baru (新人) di Gudang Logistik bersama Senpai Sato. '
              : 'Memulai perjalanan sebagai desainer lepas bersama klien lokal Ibu Tanaka di Kafe Kissa. ') +
            `Impian utama (夢): ${goalDef.title} (${goalDef.targetText}).`,
        });
        saveGame(s);
        this.callbacks.onBubble(`Impianku: ${goalDef.title}! ${goalDef.icon}`);
        this.render();
        break;
      }
      case 'close-modal': {
        cozyAudio.playTap();
        this.closeModal();
        break;
      }
      case 'close-notice': {
        cozyAudio.playTap();
        this.closeModal();
        this.checkAndTriggerMorningEvent();
        break;
      }
      case 'open-phone': {
        this.openModal({ type: 'phone' });
        break;
      }
      case 'open-vocab': {
        this.openModal({ type: 'vocab' });
        break;
      }
      case 'open-diary': {
        learnVocab(s, 'nikki');
        this.openModal({ type: 'diary' });
        break;
      }
      case 'open-diary-goals': {
        cozyAudio.playTap();
        learnVocab(s, 'nikki');
        this.diaryTab = 'goals';
        this.openModal({ type: 'diary' });
        break;
      }
      case 'walk-door': {
        cozyAudio.playTap();
        this.callbacks.onQuickWalkTo('door');
        break;
      }
      case 'sleep-next-day': {
        cozyAudio.playSuccess();
        const res = sleepToNextDay(s);
        this.activeModal = null;
        if (res.rentEvent === 'paid') {
          learnVocab(s, 'yachin');
          this.openModal({
            type: 'event_notice',
            icon: '🏠',
            title: 'Sewa Mingguan (家賃) Terbayar!',
            body: `Tagihan sewa kamar ¥${s.rentAmount.toLocaleString('id-ID')} sudah otomatis terbayar. Kamu aman untuk 7 hari ke depan!`,
          });
        } else {
          const dreamPart = s.lastDreamText ? ` 💭 ${s.lastDreamText}` : '';
          this.showToast(`Selamat pagi, Hari ${s.day}${s.weather === 'hujan' ? ' (🌧️ Hujan)' : ''}!${dreamPart}`);
          this.callbacks.onBubble(s.weather === 'hujan' ? 'Hujan di luar jendela 🌧️' : 'Pagi baru di Jepang ☀️');
          this.checkAndTriggerMorningEvent();
        }
        this.render();
        break;
      }
      case 'power-nap': {
        cozyAudio.playTap();
        applyStatDelta(s, { energi: 25, mental: 4 });
        const wrap = advanceTimeBlock(s);
        this.closeModal();
        this.showToast('Rebahan sebentar... +25 Energi');
        if (wrap.wrappedDay) this.checkAndTriggerMorningEvent();
        break;
      }
      case 'start-flashcard': {
        if (s.stats.energi < 10) {
          cozyAudio.playAwkward();
          this.showToast('Energi terlalu rendah (<10%) untuk latihan flashcard. Istirahat dulu di Futon!');
          return;
        }
        const questions = buildFlashcardQuiz(s);
        this.openModal({
          type: 'flashcard_quiz',
          questions,
          index: 0,
          correctCount: 0,
          lastFeedback: null,
          learnedIds: [],
        });
        break;
      }
      case 'answer-flashcard': {
        if (this.activeModal?.type !== 'flashcard_quiz') return;
        const choiceId = el.dataset.choiceId;
        const q = this.activeModal.questions[this.activeModal.index];
        const correct = choiceId === q.vocab.id;
        if (correct) {
          cozyAudio.playSuccess();
          this.activeModal.correctCount += 1;
          learnVocab(s, q.vocab.id);
          if (!this.activeModal.learnedIds.includes(q.vocab.id)) {
            this.activeModal.learnedIds.push(q.vocab.id);
          }
          this.activeModal.lastFeedback = `✅ Tepat! 「${q.vocab.jp}」 (${q.vocab.romaji}) = ${q.vocab.meaning}`;
        } else {
          cozyAudio.playAwkward();
          this.activeModal.lastFeedback = `😅 Hampir! 「${q.vocab.jp}」 artinya: ${q.vocab.meaning}`;
        }

        if (this.activeModal.index < this.activeModal.questions.length - 1) {
          this.activeModal.index += 1;
        } else {
          const total = this.activeModal.questions.length;
          const hasPoster = s.decorUnlocked.includes('poster');
          const xp = 15 + this.activeModal.correctCount * 5 + (hasPoster ? 4 : 0);
          const mental = this.activeModal.correctCount === total ? 6 : 2;
          const summary =
            this.activeModal.correctCount === total
              ? 'Sempurna 3/3! Ingatan kosakata Jepangmu makin tajam — mental ikut naik percaya diri!'
              : this.activeModal.correctCount >= 2
                ? 'Bagus sekali! Sebagian besar kartu terjawab tepat dan masuk ke catatan bahasamu.'
                : 'Tetap semangat! Mengulang kartu flashcard setiap hari bikin bahasa Jepang cepat melekat.';
          applyStatDelta(s, { energi: -10, bahasaXp: xp, mental });
          this.activeModal.finished = { xp, mental, summary };
        }
        saveGame(s);
        this.render();
        break;
      }
      case 'finish-flashcard': {
        cozyAudio.playTap();
        const wrap = advanceTimeBlock(s);
        this.closeModal();
        this.callbacks.onBubble('Kosakata makin nempel! 🃏');
        if (wrap.wrappedDay) {
          this.callbacks.onSyncLocationAfterSleep();
          this.checkAndTriggerMorningEvent();
        }
        break;
      }
      case 'study-jp': {
        if (s.stats.energi < 12) {
          cozyAudio.playAwkward();
          this.showToast('Energi terlalu rendah untuk belajar. Istirahat dulu di Futon!');
          return;
        }
        cozyAudio.playSuccess();
        const hasPoster = s.decorUnlocked.includes('poster');
        const hasHeadphones = s.gadgetsUnlocked.includes('headphones');
        const xpGain = 18 + (hasPoster ? 5 : 0) + (hasHeadphones ? 4 : 0) + (s.lifeGoal === 'bahasa' ? 3 : 0);
        const mentalGain = 3 + (hasHeadphones ? 5 : 0);
        applyStatDelta(s, { energi: -15, bahasaXp: xpGain, mental: mentalGain });
        const nextWord = JP_VOCAB_LIST.find((v) => !s.learnedVocab.includes(v.id));
        if (nextWord) {
          learnVocab(s, nextWord.id);
          this.showToast(`+${xpGain} XP Bahasa! Menguasai 「${nextWord.jp}」 = ${nextWord.meaning}`);
          this.callbacks.onBubble(`${nextWord.romaji}!`);
        } else {
          this.showToast(`+${xpGain} XP Bahasa! Semua kosakata Bab 1 sudah tercatat.`);
        }
        const wrap = advanceTimeBlock(s);
        this.closeModal();
        if (wrap.wrappedDay) this.checkAndTriggerMorningEvent();
        break;
      }
      case 'switch-career': {
        cozyAudio.playTap();
        s.path = s.path === 'pekerja' ? 'freelance' : 'pekerja';
        saveGame(s);
        this.showToast(`Berpindah ke Jalur ${s.path === 'pekerja' ? 'Pekerja (Shift)' : 'Freelance'}!`);
        this.render();
        break;
      }
      case 'cook-recipe': {
        const recId = el.dataset.recipe;
        const rec = COOKING_RECIPES.find((r) => r.id === recId);
        if (!rec) return;
        const canCook = rec.ingredients.every((ing) => {
          const found = s.inventory.find((i) => i.id === ing.itemId);
          return Boolean(found && found.qty >= ing.qty);
        });
        if (!canCook) {
          cozyAudio.playAwkward();
          this.showToast('Bahan belum lengkap! Beli Sayur (野菜セット) & Telur (卵) di Konbini.');
          return;
        }
        cozyAudio.playSuccess();
        rec.ingredients.forEach((ing) => {
          const found = s.inventory.find((i) => i.id === ing.itemId);
          if (found) found.qty = Math.max(0, found.qty - ing.qty);
        });
        rec.vocabIds.forEach((vid) => learnVocab(s, vid));
        s.cookedCount += 1;
        const hasRiceCooker = s.gadgetsUnlocked.includes('rice_cooker');
        const totalHunger = rec.hungerRestore + (hasRiceCooker ? 12 : 0);
        const totalHealth = rec.healthDelta + (hasRiceCooker ? 5 : 0);
        applyStatDelta(s, {
          lapar: totalHunger,
          kesehatan: totalHealth,
          mental: rec.mentalDelta,
          bahasaXp: 8,
        });
        addDiaryEntry(s, {
          icon: rec.icon,
          title: `Masak Sendiri (自炊): ${rec.name}`,
          note: rec.description,
        });
        saveGame(s);
        this.showToast(
          `🍳 Memasak ${rec.name}${hasRiceCooker ? ' (Bonus Rice Cooker!)' : ''}! +${totalHunger} Kenyang, +${totalHealth} Sehat, +${rec.mentalDelta} Mental`
        );
        this.callbacks.onBubble('Masakan sendiri 自炊 paling nikmat! 🍳');
        this.emitFloat(`🍳 Enak! +${totalHunger} Kenyang`, '#2f6f57');
        this.render();
        break;
      }
      case 'eat-item': {
        const itemId = el.dataset.item;
        const item = s.inventory.find((i) => i.id === itemId && i.qty > 0);
        if (!item) return;
        cozyAudio.playSuccess();
        item.qty -= 1;
        applyStatDelta(s, { lapar: item.hungerRestore, kesehatan: item.healthDelta, mental: 4 });
        saveGame(s);
        this.showToast(`Nikmat! +${item.hungerRestore} Kenyang`);
        this.callbacks.onBubble('Itadakimasu! 🍚');
        this.emitFloat(`🍚 +${item.hungerRestore} Kenyang`, '#d48a29');
        this.render();
        break;
      }
      case 'buy-decor': {
        const decId = el.dataset.decor;
        const dec = DECOR_CATALOG.find((d) => d.id === decId);
        if (!dec || s.yen < dec.price || s.decorUnlocked.includes(dec.id)) return;
        cozyAudio.playSuccess();
        s.yen -= dec.price;
        s.decorUnlocked.push(dec.id);
        applyStatDelta(s, { mental: dec.mentalBonus });
        addDiaryEntry(s, {
          icon: dec.icon,
          title: `Memasang Furnitur Baru: ${dec.name}`,
          note: `Kamar 1K Sakura-sou makin hangat dan terasa seperti rumah sendiri setelah memasang ${dec.name}!`,
        });
        saveGame(s);
        this.showToast(`${dec.name} dikirim & terpasang di Kamar 1K! (+${dec.mentalBonus} Mental)`);
        this.emitFloat(`${dec.icon} Terpasang! +${dec.mentalBonus} Mental`, '#2f6f57');
        this.callbacks.onBubble(`Kamar 1K makin cozy! ${dec.icon}`);
        this.render();
        break;
      }
      case 'buy-equip-outfit': {
        const outfitId = el.dataset.outfit;
        const outfit = OUTFIT_CATALOG.find((o) => o.id === outfitId);
        if (!outfit) return;
        const owned = s.outfitsUnlocked.includes(outfit.id);
        if (owned) {
          if (s.equippedOutfit === outfit.id) {
            cozyAudio.playTap();
            this.showToast(`Kamu sedang mengenakan ${outfit.name}!`);
            return;
          }
          cozyAudio.playTap();
          s.equippedOutfit = outfit.id;
          saveGame(s);
          this.showToast(`Berganti pakaian ke ${outfit.name}!`);
          this.callbacks.onBubble(`Pakai ${outfit.name}! ${outfit.icon}`);
          this.render();
          return;
        }
        if (s.yen < outfit.price) {
          cozyAudio.playAwkward();
          this.showToast(`Saldo kurang — butuh ¥${outfit.price.toLocaleString('id-ID')} untuk ${outfit.name}.`);
          return;
        }
        cozyAudio.playSuccess();
        s.yen -= outfit.price;
        s.outfitsUnlocked.push(outfit.id);
        s.equippedOutfit = outfit.id;
        learnVocab(s, 'osusume');
        applyStatDelta(s, { mental: outfit.mentalBonus, bahasaXp: 6 });
        addDiaryEntry(s, {
          icon: outfit.icon,
          title: `Beli Pakaian Baru: ${outfit.name}`,
          note: `Mampir ke Butik Pakaian Sakura (洋服店) dan membeli ${outfit.name} (${outfit.jpName}). Penampilan baru bikin semangat merantau!`,
        });
        saveGame(s);
        this.showToast(`Membeli & mengenakan ${outfit.name}! (+${outfit.mentalBonus} Mental, +6 XP)`);
        this.callbacks.onBubble(`Baju baru nih! ${outfit.icon}`);
        this.render();
        break;
      }
      case 'buy-gadget': {
        const gId = el.dataset.gadget;
        const allGadgets = [...ELECTRONICS_CATALOG, ...BIKESHOP_CATALOG];
        const g = allGadgets.find((item) => item.id === gId);
        if (!g || s.gadgetsUnlocked.includes(g.id)) return;
        if (s.yen < g.price) {
          cozyAudio.playAwkward();
          this.showToast(`Saldo kurang — butuh ¥${g.price.toLocaleString('id-ID')} untuk ${g.name}.`);
          return;
        }
        cozyAudio.playSuccess();
        s.yen -= g.price;
        s.gadgetsUnlocked.push(g.id);
        learnVocab(s, 'osusume');
        applyStatDelta(s, {
          mental: g.mentalBonus,
          energi: g.id === 'sneakers' ? 8 : 0,
          bahasaXp: 6,
        });
        addDiaryEntry(s, {
          icon: g.icon,
          title: `Membeli Perlengkapan Baru: ${g.name}`,
          note: `Membeli ${g.name} (${g.jpName}) di ${g.shop === 'electronics' ? 'Toko Elektronik Sakura' : 'Toko Sepeda & Olahraga'}. ${g.perkTag}`,
        });
        saveGame(s);
        this.showToast(`${g.icon} ${g.name} berhasil dibeli! (${g.perkTag})`);
        this.callbacks.onBubble(`Asyik punya ${g.name}! ${g.icon}`);
        this.render();
        break;
      }
      case 'buy-supermarket-item': {
        const itemId = el.dataset.item;
        const item = SUPERMARKET_CATALOG.find((x) => x.id === itemId);
        if (!item) return;
        if (s.yen < item.price) {
          cozyAudio.playAwkward();
          this.showToast(`Saldo kurang — butuh ¥${item.price.toLocaleString('id-ID')} untuk ${item.name}.`);
          return;
        }
        cozyAudio.playSuccess();
        s.yen -= item.price;
        if (item.kind === 'food_inventory') {
          const existing = s.inventory.find((i) => i.id === item.id);
          if (existing) {
            existing.qty += 1;
          } else {
            s.inventory.push({
              id: item.id,
              name: item.name,
              jpId: 'yasai',
              qty: 1,
              hungerRestore: item.hungerRestore ?? 30,
              healthDelta: item.healthDelta ?? 8,
            });
          }
          learnVocab(s, 'yasai');
          this.showToast(`${item.icon} ${item.name} masuk ke kulkas dapur Kamar 1K! (-¥${item.price})`);
          this.callbacks.onBubble(`Belanja hemat di Supermarket! ${item.icon}`);
        } else if (item.kind === 'study_book') {
          let unlocked = 0;
          for (const v of JP_VOCAB_LIST) {
            if (!s.learnedVocab.includes(v.id)) {
              learnVocab(s, v.id);
              unlocked += 1;
              if (unlocked >= 2) break;
            }
          }
          applyStatDelta(s, { bahasaXp: item.xpDelta ?? 18, mental: item.mentalDelta ?? 6 });
          this.showToast(`📓 ${item.name} dipelajari! (+${item.xpDelta} XP Bahasa & +${unlocked} kosakata baru)`);
          this.callbacks.onBubble('Buku Kanji 100 Yen mantap! 📓');
        } else {
          applyStatDelta(s, { mental: item.mentalDelta ?? 12, kesehatan: item.healthDelta ?? 10 });
          this.showToast(`${item.icon} ${item.name} dibeli! (+${item.mentalDelta} Mental, +${item.healthDelta} Sehat)`);
          this.callbacks.onBubble('Hemat banget pojok 100 Yen! 🧼');
        }
        saveGame(s);
        this.render();
        break;
      }
      case 'buy-instant-item': {
        const shop = el.dataset.shop;
        const itemId = el.dataset.item;
        const pool: InstantShopItem[] =
          shop === 'bakery'
            ? BAKERY_CATALOG
            : shop === 'ramen'
              ? RAMEN_MENU_CATALOG
              : shop === 'bookstore'
                ? BOOKSTORE_CATALOG
                : CAFE_MENU_CATALOG;
        const item = pool.find((x) => x.id === itemId);
        if (!item) return;
        if (s.yen < item.price) {
          cozyAudio.playAwkward();
          this.showToast(`Saldo kurang — butuh ¥${item.price.toLocaleString('id-ID')} untuk ${item.name}.`);
          return;
        }
        cozyAudio.playSuccess();
        s.yen -= item.price;
        let unlocked = 0;
        if (item.unlockWords) {
          for (const v of JP_VOCAB_LIST) {
            if (!s.learnedVocab.includes(v.id)) {
              learnVocab(s, v.id);
              unlocked += 1;
              if (unlocked >= item.unlockWords) break;
            }
          }
        }
        if (item.vocabId) learnVocab(s, item.vocabId);
        applyStatDelta(s, {
          lapar: item.hungerDelta ?? 0,
          energi: item.energyDelta ?? 0,
          mental: item.mentalDelta ?? 0,
          kesehatan: item.healthDelta ?? 0,
          bahasaXp: item.xpDelta ?? 0,
          bondMentor: item.bondMentor ?? 0,
        });
        saveGame(s);
        const extra = unlocked > 0 ? ` · +${unlocked} kosakata baru!` : '';
        this.showToast(`${item.icon} Menikmati ${item.name} (-¥${item.price})${extra}`);
        this.callbacks.onBubble(`Oishii! ${item.icon}`);
        this.render();
        break;
      }
      case 'learn-door-gomi': {
        cozyAudio.playSuccess();
        learnVocab(s, 'gomi');
        applyStatDelta(s, { bahasaXp: 8 });
        saveGame(s);
        this.showToast('Kosakata 「燃えるゴミ」 (Sampah bisa dibakar) tercatat!');
        this.render();
        break;
      }
      case 'open-konbini': {
        this.openModal({ type: 'konbini_shop', translated: false });
        break;
      }
      case 'translate-konbini': {
        cozyAudio.playTap();
        applyStatDelta(s, { mental: -3, bahasaXp: 6 });
        KONBINI_PRODUCTS.forEach((p) => learnVocab(s, p.vocabId));
        saveGame(s);
        this.openModal({ type: 'konbini_shop', translated: true });
        this.showToast('Label produk diterjemahkan & disimpan ke Buku Kosakata!');
        break;
      }
      case 'pick-konbini-item': {
        const prodId = el.dataset.prod;
        const prod = KONBINI_PRODUCTS.find((p) => p.id === prodId);
        if (!prod) return;
        const { price, discounted } = getKonbiniPrice(s, prod);
        if (s.yen < price) return;
        const prompt = CASHIER_PROMPTS[Math.floor(Math.random() * CASHIER_PROMPTS.length)];
        this.openModal({
          type: 'konbini_cashier',
          product: prod,
          paidPrice: price,
          discounted,
          prompt,
          translated: false,
          timeLeft: 15,
          timedOut: false,
        });
        break;
      }
      case 'translate-cashier': {
        if (this.activeModal?.type !== 'konbini_cashier') return;
        cozyAudio.playTap();
        applyStatDelta(s, { mental: -3 });
        learnVocab(s, this.activeModal.prompt.vocabId);
        this.activeModal.translated = true;
        saveGame(s);
        this.render();
        break;
      }
      case 'quick-cashier-mastered':
      case 'answer-cashier': {
        if (this.activeModal?.type !== 'konbini_cashier') return;
        this.stopCashierTimer();
        const isFastFluent = action === 'quick-cashier-mastered';
        const opt = isFastFluent
          ? this.activeModal.prompt.options.find((o) => o.isCorrect) ?? this.activeModal.prompt.options[0]
          : this.activeModal.prompt.options.find((o) => o.id === el.dataset.opt);
        if (!opt) return;
        const prod = this.activeModal.product;
        const paid = this.activeModal.paidPrice;
        s.yen = Math.max(0, s.yen - paid + (opt.yenDelta ?? 0));
        const qtyAdd = prod.id === 'yasai' || prod.id === 'tamago' ? 2 : 1;
        const existing = s.inventory.find((i) => i.id === prod.id);
        if (existing) {
          existing.qty += qtyAdd;
        } else {
          s.inventory.push({
            id: prod.id,
            name: JP_VOCAB[prod.vocabId].meaning.split('(')[0].trim(),
            jpId: prod.vocabId,
            qty: qtyAdd,
            hungerRestore: prod.hungerRestore,
            healthDelta: prod.healthDelta,
          });
        }
        learnVocab(s, prod.vocabId);
        learnVocab(s, this.activeModal.prompt.vocabId);
        if (this.activeModal.discounted) {
          learnVocab(s, 'waribiki');
        }
        applyStatDelta(s, {
          mental: (opt.mentalDelta ?? 0) + (isFastFluent ? 2 : 0),
          bahasaXp: (opt.xpDelta ?? 10) + (this.activeModal.discounted ? 4 : 0),
        });
        if (opt.isCorrect) cozyAudio.playSuccess();
        else cozyAudio.playAwkward();

        if (isFastFluent) {
          const wrap = advanceTimeBlock(s);
          this.closeModal();
          this.callbacks.onBubble(`⚡ Lancar di kasir! Belanjaan aman 🍙`);
          this.emitFloat(`⚡ Lancar! -¥${paid}`, '#2f6f57');
          saveGame(s);
          if (wrap.wrappedDay) {
            this.callbacks.onSyncLocationAfterSleep();
            this.checkAndTriggerMorningEvent();
          } else {
            this.render();
          }
          break;
        }

        this.activeModal.result =
          opt.outcomeText +
          (this.activeModal.discounted
            ? ` (Hemat 30% berkat Stiker Diskon Malam 割引!)`
            : '');
        saveGame(s);
        this.render();
        break;
      }
      case 'finish-konbini': {
        cozyAudio.playTap();
        const paid = this.activeModal?.type === 'konbini_cashier' ? this.activeModal.paidPrice : 0;
        const wrap = advanceTimeBlock(s);
        this.closeModal();
        this.callbacks.onBubble('Belanjaan aman di tas 🍙');
        if (paid > 0) this.emitFloat(`🍙 -¥${paid}`, '#c95c3c');
        if (wrap.wrappedDay) {
          this.callbacks.onSyncLocationAfterSleep();
          this.checkAndTriggerMorningEvent();
        }
        break;
      }
      case 'start-work': {
        if (s.workedToday) return;
        if (s.stats.energi < 25) {
          cozyAudio.playAwkward();
          this.showToast('Terlalu lelah untuk bekerja! Tidur dulu di Futon.');
          return;
        }
        if (s.path === 'freelance') {
          const brief = FREELANCE_BRIEFS[(s.day - 1) % FREELANCE_BRIEFS.length];
          this.openModal({
            type: 'freelance_builder',
            brief,
            selections: {},
            translated: false,
          });
        } else {
          // 6-parcel conveyor shift: all 5 unique labels + 1 bonus parcel
          const shuffled = [...PARCEL_POOL].sort(() => Math.random() - 0.5);
          const extra = shuffled[Math.floor(Math.random() * shuffled.length)];
          const parcels = [...shuffled, extra];
          this.openModal({
            type: 'parcel_sort',
            parcels,
            index: 0,
            correctCount: 0,
            combo: 0,
            maxCombo: 0,
            translatedCurrent: false,
            lastFeedback: null,
          });
        }
        break;
      }
      case 'translate-parcel': {
        if (this.activeModal?.type !== 'parcel_sort') return;
        const parcel = this.activeModal.parcels[this.activeModal.index];
        cozyAudio.playTap();
        applyStatDelta(s, { mental: -2 });
        learnVocab(s, parcel.vocabId);
        this.activeModal.translatedCurrent = true;
        saveGame(s);
        this.render();
        break;
      }
      case 'sort-parcel': {
        if (this.activeModal?.type !== 'parcel_sort') return;
        const zone = el.dataset.zone as 'fragile' | 'cold' | 'express';
        const parcel = this.activeModal.parcels[this.activeModal.index];
        const correct = zone === parcel.correctZone;
        learnVocab(s, parcel.vocabId);
        if (correct) {
          cozyAudio.playSuccess();
          this.activeModal.correctCount += 1;
          this.activeModal.combo += 1;
          this.activeModal.maxCombo = Math.max(this.activeModal.maxCombo, this.activeModal.combo);
          this.activeModal.lastWasCorrect = true;
          const comboShout =
            this.activeModal.combo >= 3
              ? `🔥 COMBO ×${this.activeModal.combo}! Mantap!`
              : this.activeModal.combo === 2
                ? `✨ Combo ×2!`
                : '✅ Tepat!';
          this.activeModal.lastFeedback = `${comboShout} "${parcel.labelJp}" (${JP_VOCAB[parcel.vocabId].meaning}) masuk peti yang pas!`;
        } else {
          cozyAudio.playAwkward();
          this.activeModal.combo = 0;
          this.activeModal.lastWasCorrect = false;
          this.activeModal.lastFeedback = `😅 Ups, beda rak! "${parcel.labelJp}" artinya: ${JP_VOCAB[parcel.vocabId].meaning}. Tetap lanjut!`;
        }

        if (this.activeModal.index < this.activeModal.parcels.length - 1) {
          this.activeModal.index += 1;
          this.activeModal.translatedCurrent = false;
        } else {
          // Finalize shift payout + Combo Bonus + Career Rank & Streak Bonus
          const prog = recordWorkCompletion(s);
          const ratio = this.activeModal.correctCount / this.activeModal.parcels.length;
          const baseYen = Math.round(3000 + ratio * 2200);
          const comboBonusYen = this.activeModal.maxCombo >= 2 ? this.activeModal.maxCombo * 150 : 0;
          const yen = baseYen + comboBonusYen + prog.rankInfo.bonusYen + prog.streakBonusYen;
          const xp = Math.round(12 + ratio * 14);
          const bond = (ratio >= 0.75 ? 12 : 5) + (s.workStreak >= 2 ? 2 : 0);
          const bonusParts: string[] = [];
          if (prog.rankInfo.bonusYen > 0) {
            bonusParts.push(`Bonus Rank ${prog.rankInfo.rank} (+¥${prog.rankInfo.bonusYen.toLocaleString('id-ID')})`);
          }
          if (prog.streakBonusYen > 0) {
            bonusParts.push(`Streak ${s.workStreak} hari (+¥${prog.streakBonusYen.toLocaleString('id-ID')})`);
          }
          const summary =
            ratio === 1
              ? `Luar biasa! Semua ${this.activeModal.parcels.length} paket di ban berjalan tersortir tanpa cela (Combo ×${this.activeModal.maxCombo}). Senpai Sato tersenyum bangga: "Otsukaresama!"`
              : ratio >= 0.5
                ? 'Shift bagus! Ritme ban berjalanmu makin lincah, dan beberapa label Kanji penting sudah menempel di kepala.'
                : 'Shift hari ini cukup seru dan jadi latihan berharga—besok kamu pasti langsung hapal semua stiker kardus!';
          learnVocab(s, 'otsukaresama');
          applyStatDelta(s, {
            yen,
            bahasaXp: xp,
            energi: -34,
            lapar: -24,
            mental: ratio >= 0.75 ? 6 : -3,
            bondMentor: bond,
          });
          s.workedToday = true;
          const stampInfo = advanceStampCard(s);
          this.activeModal.finished = {
            yen,
            comboBonusYen,
            bonusNote: bonusParts.join(' · '),
            xp,
            bond,
            summary,
            promotedLabel: prog.promotedTo
              ? `Rank ${prog.promotedTo.rank} — ${prog.promotedTo.label} (${prog.promotedTo.jpTitle})`
              : undefined,
            stampInfo,
          };
        }
        saveGame(s);
        this.render();
        break;
      }
      case 'select-spec': {
        if (this.activeModal?.type !== 'freelance_builder') return;
        const specKey = el.dataset.spec;
        const choiceId = el.dataset.choice;
        if (!specKey || !choiceId) return;
        cozyAudio.playTap();
        this.activeModal.selections[specKey] = choiceId;
        this.render();
        break;
      }
      case 'translate-brief': {
        if (this.activeModal?.type !== 'freelance_builder') return;
        cozyAudio.playTap();
        applyStatDelta(s, { mental: -4 });
        this.activeModal.brief.vocabIds.forEach((vid) => learnVocab(s, vid));
        this.activeModal.translated = true;
        saveGame(s);
        this.render();
        break;
      }
      case 'submit-brief': {
        if (this.activeModal?.type !== 'freelance_builder') return;
        const b = this.activeModal.brief;
        let matched = 0;
        b.specs.forEach((sp) => {
          if (this.activeModal?.type === 'freelance_builder' && this.activeModal.selections[sp.key] === sp.correctChoiceId) {
            matched += 1;
          }
        });
        const prog = recordWorkCompletion(s);
        const total = b.specs.length;
        const ratio = matched / total;
        const baseYen = Math.round(b.rewardYen * (0.45 + ratio * 0.55));
        const yen = baseYen + prog.rankInfo.bonusYen + prog.streakBonusYen;
        const xp = Math.round(12 + ratio * (b.rewardXp - 10));
        const bond = (matched === total ? 14 : matched >= 2 ? 7 : 2) + (s.workStreak >= 2 ? 2 : 0);
        const bonusParts: string[] = [];
        if (prog.rankInfo.bonusYen > 0) {
          bonusParts.push(`Bonus Rank ${prog.rankInfo.rank} (+¥${prog.rankInfo.bonusYen.toLocaleString('id-ID')})`);
        }
        if (prog.streakBonusYen > 0) {
          bonusParts.push(`Streak ${s.workStreak} hari (+¥${prog.streakBonusYen.toLocaleString('id-ID')})`);
        }
        const feedback =
          matched === total
            ? 'Semua spesifikasi sesuai brief Jepang! Klien sangat terkesan dengan desainmu dan langsung transfer penuh.'
            : matched >= 2
              ? 'Sebagian besar sudah tepat! Ada 1 detail kecil yang perlu dipoles, namun klien tetap mengapresiasi usahamu.'
              : 'Waduh, beberapa permintaan bahasa Jepang terlewat! Klien meminta revisi kecil, jadi pelajaran berharga untuk proyek berikutnya.';

        b.vocabIds.forEach((vid) => learnVocab(s, vid));
        applyStatDelta(s, {
          yen,
          bahasaXp: xp,
          energi: -b.energyCost,
          lapar: -b.hungerCost,
          mental: matched === total ? 8 : -4,
          bondMentor: bond,
        });
        s.workedToday = true;
        const stampInfo = advanceStampCard(s);
        if (matched >= 2) cozyAudio.playSuccess();
        else cozyAudio.playAwkward();

        this.activeModal.result = {
          matched,
          total,
          yen,
          bonusNote: bonusParts.join(' · '),
          xp,
          bond,
          feedback,
          promotedLabel: prog.promotedTo
            ? `Rank ${prog.promotedTo.rank} — ${prog.promotedTo.label} (${prog.promotedTo.jpTitle})`
            : undefined,
          stampInfo,
        };
        saveGame(s);
        this.render();
        break;
      }
      case 'finish-work': {
        cozyAudio.playTap();
        const earned =
          this.activeModal?.type === 'parcel_sort'
            ? this.activeModal.finished?.yen ?? 0
            : this.activeModal?.type === 'freelance_builder'
              ? this.activeModal.result?.yen ?? 0
              : 0;
        const wrap = advanceTimeBlock(s);
        this.closeModal();
        this.callbacks.onBubble('Otsukaresama desu! 💴');
        if (earned > 0) this.emitFloat(`+¥${earned.toLocaleString('id-ID')} 💴`, '#2f6f57');
        if (wrap.wrappedDay) {
          this.callbacks.onSyncLocationAfterSleep();
          this.checkAndTriggerMorningEvent();
        }
        break;
      }
      case 'visit-park': {
        if (s.visitedParkToday) return;
        s.visitedParkToday = true;
        const ev = PARK_ENCOUNTERS[(s.day - 1) % PARK_ENCOUNTERS.length];
        this.openModal({
          type: 'story_event',
          event: ev,
          translated: false,
          advanceSlotOnClose: true,
        });
        break;
      }
      case 'visit-clinic': {
        this.openModal({
          type: 'story_event',
          event: getClinicEvent(s.hasInsurance),
          translated: false,
          advanceSlotOnClose: true,
        });
        break;
      }
      case 'translate-story': {
        if (this.activeModal?.type !== 'story_event') return;
        cozyAudio.playTap();
        applyStatDelta(s, { mental: -2 });
        (this.activeModal.event.vocabIds ?? []).forEach((vid) => learnVocab(s, vid));
        this.activeModal.translated = true;
        saveGame(s);
        this.render();
        break;
      }
      case 'choose-story-option': {
        if (this.activeModal?.type !== 'story_event') return;
        const ch = this.activeModal.event.choices.find((c) => c.id === el.dataset.choice);
        if (!ch) return;
        if (ch.requiresYen && s.yen < ch.requiresYen) return;
        const langCheck = isChoiceLanguageUnlocked(s, ch);
        if (!langCheck.unlocked) {
          cozyAudio.playAwkward();
          this.showToast(`Pilihan Bahasa Jepang ini terkunci: ${langCheck.reason}`);
          return;
        }

        cozyAudio.playSuccess();
        if (ch.deltas) applyStatDelta(s, ch.deltas);
        if (s.lifeGoal === 'bahasa') {
          applyStatDelta(s, { bahasaXp: 3 });
        }
        if (ch.rewardItems) {
          for (const ri of ch.rewardItems) {
            const existing = s.inventory.find((i) => i.id === ri.id);
            if (existing) {
              existing.qty += ri.qty;
            } else {
              s.inventory.push({ ...ri });
            }
          }
        }
        const learnedIds: string[] = [];
        (ch.learnVocabIds ?? []).forEach((vid) => {
          learnVocab(s, vid);
          learnedIds.push(vid);
        });
        if (ch.setFlags && ch.setFlags.length > 0) {
          addStoryFlags(s, ch.setFlags);
        }
        if (
          (this.activeModal.event.location === 'morning' ||
            this.activeModal.event.location === 'side' ||
            this.activeModal.event.location === 'bond' ||
            this.activeModal.event.location === 'career') &&
          !s.seenEvents.includes(this.activeModal.event.id)
        ) {
          s.seenEvents.push(this.activeModal.event.id);
        }
        addDiaryEntry(s, {
          icon: this.activeModal.event.icon,
          title: ch.outcomeTitle,
          note: ch.diaryNote ?? ch.outcomeText,
        });
        this.activeModal.outcome = {
          title: ch.outcomeTitle,
          text: ch.outcomeText,
          learnedIds,
          jpResponseText: ch.jpResponseText,
        };
        if (ch.jpResponseText) {
          cozyAudio.speakJapanese(ch.jpResponseText.split('(')[0]);
        }
        saveGame(s);
        this.render();
        break;
      }
      case 'close-story-event': {
        if (this.activeModal?.type !== 'story_event') return;
        const shouldAdvance = this.activeModal.advanceSlotOnClose;
        cozyAudio.playTap();
        this.closeModal();
        if (shouldAdvance) {
          const wrap = advanceTimeBlock(s);
          if (wrap.wrappedDay) {
            this.callbacks.onSyncLocationAfterSleep();
            this.checkAndTriggerMorningEvent();
          }
        }
        break;
      }
      case 'call-home': {
        if (s.calledHomeToday) return;
        cozyAudio.playSuccess();
        s.calledHomeToday = true;
        const mentalBonus = 18 + (s.lifeGoal === 'keluarga' ? 4 : 0);
        applyStatDelta(s, { mental: mentalBonus, bondIbu: 12 });
        saveGame(s);
        this.showToast(`Ngobrol hangat dengan Ibu di Indonesia. +${mentalBonus} Mental ❤️`);
        this.callbacks.onBubble('Kangen rumah terobati ❤️');
        this.render();
        break;
      }
      case 'remit-home': {
        if (s.yen < 3000) return;
        cozyAudio.playSuccess();
        learnVocab(s, 'shiokuri');
        addStoryFlags(s, ['sent_first_shiokuri']);
        const mentalBonus = 16 + (s.lifeGoal === 'keluarga' ? 4 : 0);
        applyStatDelta(s, { yen: -3000, remitYen: 3000, mental: mentalBonus, bondIbu: 20, bahasaXp: 8 });
        s.messages.unshift({
          id: `msg-remit-${Date.now()}`,
          sender: 'Ibu (Indonesia)',
          role: 'Keluarga',
          text: 'Alhamdulillah Nak, kiriman ¥3.000 sudah masuk! Ibu terharu sekali. Jaga kesehatanmu di sana ya ❤️',
          day: s.day,
          unread: false,
        });
        addDiaryEntry(s, {
          icon: '💌',
          title: 'Mengirim Uang (仕送り) ke Ibu',
          note: `Berhasil menyisihkan ¥3.000 untuk dikirim ke kampung halaman (Total kiriman: ¥${s.totalRemittedYen.toLocaleString('id-ID')}).`,
        });
        saveGame(s);
        this.showToast(`Berhasil mengirim ¥3.000 (仕送り) ke Ibu! +${mentalBonus} Mental`);
        this.render();
        break;
      }
      case 'copy-save-code': {
        const code = exportSaveCode(s);
        if (navigator.clipboard) {
          void navigator.clipboard.writeText(code);
          this.showToast('Kode save berhasil disalin ke clipboard!');
        } else {
          window.prompt('Salin kode save ini:', code);
        }
        break;
      }
      case 'open-import-title':
      case 'open-import-modal': {
        this.openModal({ type: 'code_import' });
        break;
      }
      case 'submit-save-code': {
        const input = document.getElementById('save-code-input') as HTMLTextAreaElement | null;
        if (!input) return;
        const parsed = importSaveCode(input.value);
        if (!parsed) {
          cozyAudio.playAwkward();
          this.showToast('Kode save tidak valid. Pastikan seluruh teks disalin dengan benar.');
          return;
        }
        cozyAudio.playSuccess();
        parsed.screen = parsed.path === 'belum_pilih' ? 'path_select' : 'playing';
        saveGame(parsed);
        this.activeModal = null;
        this.callbacks.onStateReplaced(parsed);
        this.showToast(`Progres Hari ${parsed.day} berhasil dimuat!`);
        break;
      }
      case 'continue-sandbox': {
        cozyAudio.playSuccess();
        s.postChapterMode = true;
        s.endingReached = null;
        s.rentDueDay = s.day + 7;
        saveGame(s);
        this.showToast('🌟 Mode Santai Pasca-Bab 1 aktif! Lengkapi 10 Prestasi, 13 Bond Event & koleksi kamar sesukamu!');
        this.render();
        break;
      }
      case 'open-town-map': {
        this.openModal({ type: 'town_map' });
        break;
      }
      case 'town-walk-to': {
        const lmId = el.dataset.lm;
        if (!lmId) return;
        cozyAudio.playTap();
        this.closeModal();
        this.callbacks.onQuickWalkTo(lmId);
        break;
      }
      case 'walk-exit': {
        cozyAudio.playTap();
        this.closeModal();
        this.callbacks.onQuickWalkTo('exit_door');
        break;
      }
      case 'go-home': {
        cozyAudio.playTap();
        this.closeModal();
        this.callbacks.onEnterRoom();
        break;
      }
      case 'translate-vending': {
        cozyAudio.playTap();
        applyStatDelta(s, { mental: -2, bahasaXp: 10 });
        learnVocab(s, 'jidouhanbaiki');
        learnVocab(s, 'tsumetai');
        saveGame(s);
        this.openModal({ type: 'vending', translated: true });
        this.showToast('Kosakata 「自動販売機」 & 「つめた〜い / あたたか〜い」 tercatat!');
        break;
      }
      case 'vending-buy': {
        const drinkId = el.dataset.drink;
        const item = VENDING_CATALOG.find((v) => v.id === drinkId);
        if (!item || s.yen < item.price) return;
        cozyAudio.playSuccess();
        applyStatDelta(s, {
          yen: -item.price,
          lapar: item.hungerDelta ?? 0,
          energi: item.energyDelta ?? 0,
          mental: item.mentalDelta ?? 0,
          kesehatan: item.healthDelta ?? 0,
          bahasaXp: item.xpDelta ?? 4,
        });
        if (item.vocabId) learnVocab(s, item.vocabId);
        learnVocab(s, 'jidouhanbaiki');
        saveGame(s);
        this.closeModal();
        this.showToast(`${item.icon} Menikmati ${item.name} (-¥${item.price})!`);
        this.callbacks.onBubble(`Segar banget! ${item.icon}`);
        break;
      }
      case 'translate-signpost': {
        cozyAudio.playSuccess();
        applyStatDelta(s, { bahasaXp: 10 });
        learnVocab(s, 'eki');
        learnVocab(s, 'gomi');
        saveGame(s);
        this.openModal({ type: 'signpost', translated: true });
        this.showToast('+10 XP Bahasa! Kosakata arah jalan tercatat di Buku Catatan.');
        break;
      }
      case 'cafe-coffee': {
        if (s.yen < 350) return;
        cozyAudio.playSuccess();
        applyStatDelta(s, { yen: -350, mental: 14, energi: 12, bahasaXp: 8, bondMentor: 8 });
        learnVocab(s, 'arigatou');
        saveGame(s);
        this.closeModal();
        this.showToast('Kopi hangat di Kafe Kissa! (+14 Mental, +12 Energi)');
        this.callbacks.onBubble('Kopi Jepang hangat ☕');
        break;
      }
      case 'switch-and-work': {
        const target = el.dataset.targetPath as CareerPath;
        if (target === 'pekerja' || target === 'freelance') {
          s.path = target;
          saveGame(s);
          this.closeModal();
          this.showToast(`Berpindah ke Jalur ${target === 'pekerja' ? 'Pekerja' : 'Freelance'}!`);
          const lm = TOWN_LANDMARKS.find((l) => l.kind === (target === 'pekerja' ? 'warehouse' : 'cafe'));
          if (lm) this.handleTownLandmark(lm);
        }
        break;
      }
      case 'translate-cityhall': {
        cozyAudio.playTap();
        applyStatDelta(s, { mental: -2, bahasaXp: 8 });
        learnVocab(s, 'kuyakusho');
        learnVocab(s, 'juminhyo');
        learnVocab(s, 'hokensho');
        saveGame(s);
        this.openModal({ type: 'cityhall_reg', translated: true });
        break;
      }
      case 'complete-cityhall-reg': {
        if (s.registeredAddress) return;
        cozyAudio.playSuccess();
        s.registeredAddress = true;
        s.hasInsurance = true;
        learnVocab(s, 'kuyakusho');
        learnVocab(s, 'juminhyo');
        learnVocab(s, 'hokensho');
        applyStatDelta(s, { yen: 2000, mental: 16, bahasaXp: 20 });
        s.messages.unshift({
          id: `msg-cityhall-done-${Date.now()}`,
          sender: 'Aoi-san (Balai Kota Sakura)',
          role: 'Kependudukan',
          text: 'Selamat datang resmi di Kecamatan Sakura! Tunjangan adaptasi ¥2.000 sudah cair dan Kartu Asuransi (保険証) aktif untuk potongan biaya Klinik.',
          jpId: 'hokensho',
          day: s.day,
          unread: false,
        });
        addDiaryEntry(s, {
          icon: '🏛️',
          title: 'Resmi Terdaftar di Balai Kota Sakura (住民票)',
          note: 'Dibantu Aoi-san mengurus domisili & Kartu Asuransi (保険証). Tunjangan adaptasi ¥2.000 cair dan biaya Klinik turun jadi ¥500!',
        });
        saveGame(s);
        this.openModal({ type: 'cityhall_reg', translated: true });
        this.showToast('Domisili & Asuransi aktif! +¥2.000 tunjangan adaptasi & diskon Klinik 58%!');
        this.callbacks.onBubble('Resmi jadi warga Sakura! 🏛️');
        break;
      }
      case 'toggle-notepad': {
        cozyAudio.playTap();
        this.notepadCollapsed = !this.notepadCollapsed;
        this.render();
        break;
      }
      case 'toggle-compass': {
        cozyAudio.playTap();
        this.compassMinimized = !this.compassMinimized;
        this.render();
        break;
      }
      case 'open-flow-guide': {
        cozyAudio.playTap();
        this.openModal({ type: 'flow_guide' });
        break;
      }
      case 'compass-go': {
        const target = el.dataset.target;
        if (!target) return;
        cozyAudio.playTap();
        this.closeModal();
        if (target === 'open_script_track') {
          this.vocabTab = 'curriculum';
          this.openModal({ type: 'vocab' });
        } else if (target === 'open_map') {
          this.openModal({ type: 'town_map' });
        } else if (target === 'walk_door') {
          this.callbacks.onQuickWalkTo('door');
        } else if (target.startsWith('bond:')) {
          const bondId = target.slice(5);
          const ev = NPC_BOND_EVENTS.find((b) => b.id === bondId);
          if (ev) {
            this.openModal({
              type: 'story_event',
              event: ev,
              translated: false,
              advanceSlotOnClose: false,
            });
          }
        } else {
          this.callbacks.onQuickWalkTo(target);
        }
        break;
      }
      case 'speak-jp': {
        const text = el.dataset.speak ?? '';
        if (!text) return;
        const spoken = cozyAudio.speakJapanese(text);
        if (!spoken && !s.soundEnabled) {
          this.showToast('🔇 Suara sedang mati — nyalakan SFX di kanan atas untuk mendengar pelafalan Jepang!');
        } else {
          this.showToast(`🔊 Pelafalan Jepang: 「${text}」`);
        }
        break;
      }
      case 'open-bond-event': {
        const bondId = el.dataset.bondId;
        const ev = NPC_BOND_EVENTS.find((b) => b.id === bondId);
        if (!ev) return;
        this.openModal({
          type: 'story_event',
          event: ev,
          translated: false,
          advanceSlotOnClose: false,
        });
        break;
      }
      case 'notepad-task': {
        const target = el.dataset.target;
        if (!target) return;
        cozyAudio.playTap();
        if (target.startsWith('career:')) {
          const cid = target.slice(7);
          const ev = CAREER_STORY_EVENTS.find((c) => c.id === cid);
          if (ev) {
            this.openModal({
              type: 'story_event',
              event: ev,
              translated: false,
              advanceSlotOnClose: false,
            });
          }
        } else if (target.startsWith('bond:')) {
          const bondId = target.slice(5);
          const ev = NPC_BOND_EVENTS.find((b) => b.id === bondId);
          if (ev) {
            this.openModal({
              type: 'story_event',
              event: ev,
              translated: false,
              advanceSlotOnClose: false,
            });
          }
        } else if (target === 'open_cats') {
          this.diaryTab = 'cats';
          this.openModal({ type: 'diary' });
        } else if (target === 'open_script_track') {
          this.vocabTab = 'curriculum';
          this.openModal({ type: 'vocab' });
        } else if (target === 'open_flashcard_recent') {
          this.vocabTab = 'flashcards';
          this.openModal({ type: 'vocab' });
        } else {
          this.callbacks.onQuickWalkTo(target);
        }
        break;
      }
      case 'open-script-track': {
        cozyAudio.playTap();
        this.vocabTab = 'curriculum';
        this.openModal({ type: 'vocab' });
        break;
      }
      case 'vocab-tab': {
        const tab = el.dataset.tab as 'curriculum' | 'flashcards' | 'catalog' | undefined;
        if (tab) {
          cozyAudio.playTap();
          this.vocabTab = tab;
          this.render();
        }
        break;
      }
      case 'vocab-filter': {
        const filter = el.dataset.filter as 'all' | 'hiragana' | 'katakana' | 'kanji' | 'learning' | 'mastered' | undefined;
        if (filter) {
          cozyAudio.playTap();
          this.vocabFilter = filter;
          this.render();
        }
        break;
      }
      case 'start-script-lesson': {
        const lessonId = el.dataset.lessonId;
        const lesson = SCRIPT_LESSONS.find((l) => l.id === lessonId);
        if (!lesson) return;
        if (!isScriptStageUnlocked(s, lesson.stage)) {
          cozyAudio.playAwkward();
          this.showToast('Selesaikan tahap aksara sebelumnya terlebih dahulu!');
          return;
        }
        this.openModal({
          type: 'script_lesson',
          lesson,
          phase: 'study',
          quizIndex: 0,
          correctCount: 0,
          lastFeedback: null,
        });
        break;
      }
      case 'start-script-quiz': {
        if (this.activeModal?.type !== 'script_lesson') return;
        cozyAudio.playTap();
        this.activeModal.phase = 'quiz';
        this.activeModal.quizIndex = 0;
        this.activeModal.correctCount = 0;
        this.activeModal.lastFeedback = null;
        this.render();
        break;
      }
      case 'answer-script-quiz': {
        if (this.activeModal?.type !== 'script_lesson') return;
        const choice = el.dataset.choice ?? '';
        const l = this.activeModal.lesson;
        const q = l.quiz[this.activeModal.quizIndex];
        const correct = choice === q.correctAnswer;
        if (correct) {
          cozyAudio.playSuccess();
          this.activeModal.correctCount += 1;
          this.activeModal.lastFeedback = `✅ Benar! 「${q.promptChar}」 = ${q.correctAnswer}`;
        } else {
          cozyAudio.playAwkward();
          this.activeModal.lastFeedback = `😅 Hampir! 「${q.promptChar}」 = ${q.correctAnswer}`;
        }

        if (this.activeModal.quizIndex < l.quiz.length - 1) {
          this.activeModal.quizIndex += 1;
        } else {
          const comp = completeScriptLesson(s, l.id);
          const xpBonus = comp.rewardXp + (s.lifeGoal === 'bahasa' ? 3 : 0);
          applyStatDelta(s, { bahasaXp: xpBonus, mental: 5 });
          let stageCompletedLabel: string | null = null;
          if (comp.stageCompleted === 'hiragana') {
            stageCompletedLabel = 'LULUS HIRAGANA (ひらがな)! Tahap 2: Katakana kini terbuka!';
            addDiaryEntry(s, {
              icon: 'あ',
              title: 'Lulus Kurikulum Hiragana (ひらがな)!',
              note: 'Dasar huruf Hiragana sudah kukenal baik. Sekarang saatnya lanjut ke Katakana untuk membaca papan Konbini dan kafe!',
            });
          } else if (comp.stageCompleted === 'katakana') {
            stageCompletedLabel = 'LULUS KATAKANA (カタカナ)! Tahap 3: Kanji Dasar kini terbuka!';
            addDiaryEntry(s, {
              icon: 'ア',
              title: 'Lulus Kurikulum Katakana (カタカナ)!',
              note: 'Menu kafe, papan Konbini, dan kata serapan Tokyo kini terbaca jelas. Lanjut menaklukkan Kanji Dasar!',
            });
          } else if (comp.stageCompleted === 'kanji') {
            addStoryFlags(s, ['script_trilogy_done']);
            stageCompletedLabel = 'LULUS KANJI DASAR (漢字)! Seluruh Kurikulum Aksara Selesai!';
            addDiaryEntry(s, {
              icon: '漢',
              title: 'Lulus Kurikulum Kanji Dasar (漢字)!',
              note: 'Dari nol aksara sampai bisa membaca papan stasiun, tagihan sewa, dan istilah kantor Jepang — bangga sekali!',
            });
          }
          this.activeModal.phase = 'done';
          this.activeModal.result = {
            xp: xpBonus,
            stageCompletedLabel,
            unlockedVocabIds: comp.unlockedVocabIds,
          };
          this.callbacks.onBubble(stageCompletedLabel ? 'Naik tahap aksara! 🎉' : `Pelajaran ${l.stage} beres! ✨`);
        }
        saveGame(s);
        this.render();
        break;
      }
      case 'open-flashcard-review': {
        const rawIds = el.dataset.vocabIds;
        const deck = el.dataset.deck;
        let ids: string[] = [];
        let deckTitle = 'Kosakata Interaksi';
        if (rawIds) {
          ids = rawIds.split(',').filter((id) => Boolean(JP_VOCAB[id]));
          deckTitle = ids.length === 1 ? 'Review 1 Kata' : `${ids.length} Kata Interaksi`;
        } else if (deck === 'learning') {
          ids = getNeedsReviewVocabIds(s).slice(0, 6);
          deckTitle = 'Perlu Review (Belum Hafal)';
        } else if (deck === 'stage') {
          const st: ScriptStage = getActiveScriptStage(s);
          ids = JP_VOCAB_LIST.filter((v) => getVocabScript(v) === st && !isVocabMastered(s, v.id))
            .slice(0, 6)
            .map((v) => v.id);
          deckTitle = `Tahap ${getScriptLabel(st)}`;
        } else if (deck === 'mastered') {
          ids = JP_VOCAB_LIST.filter((v) => isVocabMastered(s, v.id))
            .slice(0, 6)
            .map((v) => v.id);
          deckTitle = 'Ulangi Kata Sudah Hafal';
        } else {
          ids = s.recentVocabIds.filter((id) => Boolean(JP_VOCAB[id]));
          if (ids.length === 0) ids = getNeedsReviewVocabIds(s).slice(0, 4);
          deckTitle = '2 Kata Interaksi Terakhir';
        }
        this.openModal({
          type: 'flashcard_review',
          deckTitle,
          vocabIds: ids,
          index: 0,
          flipped: false,
          rememberedCount: 0,
          needMoreCount: 0,
          masteredNowIds: [],
          lastFeedback: null,
        });
        break;
      }
      case 'flip-review-card': {
        if (this.activeModal?.type !== 'flashcard_review') return;
        cozyAudio.playTap();
        this.activeModal.flipped = !this.activeModal.flipped;
        this.render();
        break;
      }
      case 'rate-review-card': {
        if (this.activeModal?.type !== 'flashcard_review') return;
        const remembered = el.dataset.remembered === '1';
        const vocabId = this.activeModal.vocabIds[this.activeModal.index];
        const entry = JP_VOCAB[vocabId];
        const res = reviewFlashcardVocab(s, vocabId, remembered);
        applyStatDelta(s, { bahasaXp: res.xpGained + (s.lifeGoal === 'bahasa' && remembered ? 2 : 0), mental: remembered ? 2 : 0 });

        if (remembered) {
          cozyAudio.playSuccess();
          this.activeModal.rememberedCount += 1;
          if (res.masteredNow && !this.activeModal.masteredNowIds.includes(vocabId)) {
            this.activeModal.masteredNowIds.push(vocabId);
          }
          this.activeModal.lastFeedback = entry
            ? `✅ 「${entry.jp}」 ditandai Hafal! Arti dalam kurung akan hilang di interaksi berikutnya.`
            : '✅ Ditandai Hafal!';
        } else {
          cozyAudio.playTap();
          this.activeModal.needMoreCount += 1;
          this.activeModal.lastFeedback = entry
            ? `🤔 「${entry.jp}」 disimpan di antrean belajar — artinya tetap ditampilkan dalam kurung.`
            : '🤔 Disimpan untuk diulang lagi.';
        }

        if (this.activeModal.index < this.activeModal.vocabIds.length - 1) {
          this.activeModal.index += 1;
          this.activeModal.flipped = false;
        } else {
          this.activeModal.finished = true;
        }
        saveGame(s);
        this.render();
        break;
      }
      case 'dismiss-monologue': {
        this.monologueText = null;
        this.render();
        break;
      }
      case 'map-filter': {
        const filter = el.dataset.filter as 'all' | 'kerja' | 'makan' | 'warga' | 'santai' | undefined;
        if (filter) {
          cozyAudio.playTap();
          this.mapFilter = filter;
          this.render();
        }
        break;
      }
      case 'diary-tab': {
        const tab = el.dataset.tab as 'goals' | 'notes' | 'cats' | 'milestones' | undefined;
        if (tab) {
          cozyAudio.playTap();
          this.diaryTab = tab;
          this.render();
        }
        break;
      }
      case 'reply-chat': {
        const msgId = el.dataset.msgId;
        const idx = Number(el.dataset.replyIdx);
        const msg = s.messages.find((m) => m.id === msgId);
        const choice = msg?.replyChoices?.[idx];
        if (!msg || !choice || msg.repliedText) return;
        cozyAudio.playSuccess();
        msg.repliedText = choice.replyToast;
        applyStatDelta(s, {
          mental: choice.mentalDelta,
          bondDimas: choice.bondTarget === 'dimas' ? choice.bondDelta : 0,
          bondRina: choice.bondTarget === 'rina' ? choice.bondDelta : 0,
          bondKenji: choice.bondTarget === 'kenji' ? choice.bondDelta : 0,
          bondHana: choice.bondTarget === 'hana' ? choice.bondDelta : 0,
          bondIbu: choice.bondTarget === 'ibu' ? choice.bondDelta : 0,
          bondMentor: choice.bondTarget === 'mentor' ? choice.bondDelta : 0,
        });
        saveGame(s);
        const bondNote = choice.bondDelta ? ` & +${choice.bondDelta} Relasi` : '';
        this.showToast(`Membalas pesan ${msg.sender.split(' ')[0]}! (+${choice.mentalDelta} Mental${bondNote} 💬)`);
        this.render();
        break;
      }
      case 'reset-game-inline': {
        if (!this.confirmResetPending) {
          cozyAudio.playTap();
          this.confirmResetPending = true;
          this.render();
          return;
        }
        cozyAudio.playTap();
        clearSave();
        const fresh = createInitialState();
        fresh.screen = 'title';
        fresh.soundEnabled = s.soundEnabled;
        fresh.bgmEnabled = s.bgmEnabled;
        this.confirmResetPending = false;
        this.activeModal = null;
        this.callbacks.onStateReplaced(fresh);
        break;
      }
      case 'ramen-toggle': {
        if (this.activeModal?.type !== 'ramen_rush' || this.activeModal.finished) return;
        const ingId = el.dataset.ing as RamenIngredient['id'] | undefined;
        if (!ingId) return;
        cozyAudio.playTap();
        const idx = this.activeModal.bowl.indexOf(ingId);
        if (idx >= 0) {
          this.activeModal.bowl.splice(idx, 1);
        } else {
          this.activeModal.bowl.push(ingId);
        }
        this.render();
        break;
      }
      case 'ramen-clear': {
        if (this.activeModal?.type !== 'ramen_rush' || this.activeModal.finished) return;
        cozyAudio.playTap();
        this.activeModal.bowl = [];
        this.activeModal.feedback = 'Mangkuk dikosongkan — silakan racik ulang dengan santai!';
        this.render();
        break;
      }
      case 'ramen-serve': {
        if (this.activeModal?.type !== 'ramen_rush' || this.activeModal.finished) return;
        const required = [...this.activeModal.currentOrder.items].sort();
        const chosen = [...this.activeModal.bowl].sort();
        const isExact =
          required.length === chosen.length && required.every((item, i) => item === chosen[i]);
        if (isExact) {
          cozyAudio.playSuccess();
          this.activeModal.servedCount += 1;
          const tip = this.activeModal.servedCount >= 2 ? 80 : 50;
          this.activeModal.tipYen += tip;
          this.activeModal.bowl = [];
          this.activeModal.currentOrder = pickNextRamenOrder(this.activeModal.currentOrder.jpCall);
          this.activeModal.feedback = `✨ Oishii! Pelanggan tersenyum puas! (+¥260 + tip ¥${tip})`;
        } else {
          cozyAudio.playAwkward();
          this.activeModal.feedback =
            '😅 Ups, bahan di mangkuk belum cocok dengan pesanan! Coba cek chip pesanan lalu racik ulang (tanpa denda).';
        }
        this.render();
        break;
      }
      case 'end-ramen-early': {
        if (this.activeModal?.type !== 'ramen_rush' || this.activeModal.finished) return;
        this.finalizeRamenRush();
        break;
      }
      case 'finish-ramen-rush': {
        cozyAudio.playTap();
        const wrap = advanceTimeBlock(s);
        this.closeModal();
        this.callbacks.onBubble('Otsukaresama dari Kedai Ramen! 🍜');
        if (wrap.wrappedDay) {
          this.callbacks.onSyncLocationAfterSleep();
          this.checkAndTriggerMorningEvent();
        }
        break;
      }
      case 'start-color-mix': {
        if (s.stats.energi < 12) {
          cozyAudio.playAwkward();
          this.showToast('Energi terlalu rendah (<12%) untuk meracik warna. Istirahat sebentar ya!');
          return;
        }
        this.openModal(buildColorMixState());
        break;
      }
      case 'color-drop': {
        if (this.activeModal?.type !== 'color_mix' || this.activeModal.finished) return;
        const colorId = el.dataset.color as PaintBottle['id'] | undefined;
        if (!colorId || this.activeModal.drops.length >= 6) return;
        cozyAudio.playTap();
        this.activeModal.drops.push(colorId);
        const target = COLOR_TARGETS[this.activeModal.targetIndex];
        const mixed = computeMixedColor(this.activeModal.drops);
        const sim = computeColorSimilarity(mixed.rgb, target.rgb);
        this.activeModal.feedback =
          sim >= 82
            ? `✨ Mantap (${sim}%)! Warna ${target.name} sudah pas — klik Kirim Warna!`
            : `Kecocokan saat ini ${sim}%. Coba tambah tetes lain atau klik Ulangi.`;
        this.render();
        break;
      }
      case 'color-reset': {
        if (this.activeModal?.type !== 'color_mix' || this.activeModal.finished) return;
        cozyAudio.playTap();
        this.activeModal.drops = [];
        this.activeModal.feedback = 'Palet dibersihkan — silakan teteskan tinta dari awal!';
        this.render();
        break;
      }
      case 'color-submit':
      case 'color-skip': {
        if (this.activeModal?.type !== 'color_mix' || this.activeModal.finished) return;
        const target = COLOR_TARGETS[this.activeModal.targetIndex];
        if (action === 'color-submit') {
          const mixed = computeMixedColor(this.activeModal.drops);
          const sim = computeColorSimilarity(mixed.rgb, target.rgb);
          if (sim >= 82) {
            cozyAudio.playSuccess();
            this.activeModal.matchedCount += 1;
            this.activeModal.feedback = `🎉 ${target.name} (${target.jpName}) berhasil diracik!`;
          } else {
            return;
          }
        } else {
          cozyAudio.playTap();
          this.activeModal.feedback = `Tidak apa-apa, lanjut ke palet Jepang berikutnya!`;
        }

        if (this.activeModal.targetIndex < COLOR_TARGETS.length - 1) {
          this.activeModal.targetIndex += 1;
          this.activeModal.drops = [];
        } else {
          const matched = this.activeModal.matchedCount;
          const baseYen = 1200;
          const matchYen = matched * 400;
          const totalYen = baseYen + matchYen;
          const xp = 12;
          const mental = 6;
          learnVocab(s, 'wafuu');
          learnVocab(s, 'shinpuru');
          applyStatDelta(s, {
            yen: totalYen,
            bahasaXp: xp,
            energi: -12,
            mental,
          });
          this.activeModal.finished = {
            baseYen,
            matchYen,
            totalYen,
            xp,
            mental,
            summary:
              matched === COLOR_TARGETS.length
                ? 'Sempurna 3/3! Palet Sakura, Matcha, dan Senja Tokyo racikanmu dipuji pelanggan Kafe Kissa!'
                : 'Sesi racik warna yang menenangkan! Kamu tetap menerima honor latihan dan kosakata desain Jepang.',
          };
          cozyAudio.playSuccess();
          saveGame(s);
        }
        this.render();
        break;
      }
      case 'finish-color-mix': {
        cozyAudio.playTap();
        const wrap = advanceTimeBlock(s);
        this.closeModal();
        this.callbacks.onBubble('Palet warna Jepang keren! 🎨');
        if (wrap.wrappedDay) {
          this.callbacks.onSyncLocationAfterSleep();
          this.checkAndTriggerMorningEvent();
        }
        break;
      }
      case 'reset-game': {
        cozyAudio.playTap();
        clearSave();
        const fresh = createInitialState();
        fresh.screen = 'title';
        fresh.soundEnabled = s.soundEnabled;
        fresh.bgmEnabled = s.bgmEnabled;
        this.activeModal = null;
        this.callbacks.onStateReplaced(fresh);
        break;
      }
    }
  }
}
