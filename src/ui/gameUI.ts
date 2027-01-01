import type { CareerPath, GameState } from '../types/game';
import {
  CASHIER_PROMPTS,
  COOKING_RECIPES,
  DECOR_CATALOG,
  FREELANCE_BRIEFS,
  INTRO_SLIDES,
  KONBINI_PRODUCTS,
  PARCEL_POOL,
} from '../packs/jp/scenarios';
import { getClinicEvent, PARK_ENCOUNTERS } from '../packs/jp/storyEvents';
import { JP_VOCAB, JP_VOCAB_LIST } from '../packs/jp/vocab';
import {
  formatSentenceWithVocab,
  formatVocabChipHTML,
  getLanguageLevel,
  isVocabUnderstood,
  learnVocab,
} from '../engine/languageSystem';
import {
  addDiaryEntry,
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
  importSaveCode,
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
  renderFreelanceBuilderHTML,
  renderKonbiniCashierHTML,
  renderParcelSortHTML,
  renderRamenRushHTML,
  renderStoryEventHTML,
  type ColorMixModalState,
  type FlashcardQuizModalState,
  type FreelanceBuilderModalState,
  type KonbiniCashierModalState,
  type ParcelSortModalState,
  type RamenRushModalState,
  type StoryEventModalState,
} from './minigames';
import {
  COLOR_TARGETS,
  computeColorSimilarity,
  computeMixedColor,
  pickContextualMonologue,
  SAKURA_CAT_LIST,
  SAKURA_CATS,
  type PaintBottle,
  type RamenIngredient,
} from '../packs/jp/cozyLife';
import { TOWN_LANDMARKS, type TownLandmark } from '../packs/jp/townMap';
import { BUILDING_INTERIORS, type BuildingInteriorId, type InteriorObject } from '../packs/jp/interiors';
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
  | { type: 'code_import' }
  | { type: 'town_map' }
  | { type: 'vending'; translated: boolean }
  | { type: 'signpost'; translated: boolean }
  | { type: 'cityhall_reg'; translated: boolean }
  | { type: 'place_visit'; place: 'warehouse' | 'cafe' }
  | { type: 'konbini_shop'; translated: boolean }
  | KonbiniCashierModalState
  | ParcelSortModalState
  | FreelanceBuilderModalState
  | FlashcardQuizModalState
  | RamenRushModalState
  | ColorMixModalState
  | StoryEventModalState
  | { type: 'event_notice'; title: string; body: string; icon: string };

export interface UICallbacks {
  onBubble: (text: string) => void;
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
  private mapFilter: 'all' | 'kerja' | 'makan' | 'warga' | 'santai' = 'all';
  private diaryTab: 'notes' | 'cats' = 'notes';
  private confirmResetPending = false;
  private selectedPathDraft: CareerPath = 'belum_pilih';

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

  public openModal(modal: ActiveModal): void {
    this.stopCashierTimer();
    this.stopRamenTimer();
    this.monologueText = null;
    this.confirmResetPending = false;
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
            const parcels = [...PARCEL_POOL].sort(() => Math.random() - 0.5).slice(0, 4);
            this.openModal({
              type: 'parcel_sort',
              parcels,
              index: 0,
              correctCount: 0,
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
      case 'park':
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
      case 'warehouse_sato':
        this.openModal({ type: 'place_visit', place: 'warehouse' });
        break;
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
      case 'cafe_bar':
        this.openModal({ type: 'place_visit', place: 'cafe' });
        break;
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

      // === 5 NEW BUILDINGS (ORDINARY GUARDING NPCs, NO STORY) ===
      case 'bookstore_browse':
        cozyAudio.playSuccess();
        learnVocab(s, 'osusume');
        applyStatDelta(s, { bahasaXp: 6, mental: 4 });
        saveGame(s);
        this.showToast('Membaca santai rak buku & manga di Toko Buku Aoyama! (+6 XP Bahasa, +4 Mental)');
        this.callbacks.onBubble('Banyak buku bagus di sini! 📚');
        this.render();
        break;
      case 'bookstore_staff':
        cozyAudio.playTap();
        this.showToast('Staf Toko Buku: "Irasshaimase! Silakan lihat-lihat buku rekomendasi (おすすめ) di rak sebelah kiri ya."');
        this.callbacks.onBubble('Arigatou gozaimasu! 📖');
        break;
      case 'postoffice_counter':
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
        if (s.yen < 480) {
          cozyAudio.playAwkward();
          this.showToast('Saldo kurang — butuh ¥480 untuk semangkuk Shoyu Ramen hangat.');
        } else {
          cozyAudio.playSuccess();
          applyStatDelta(s, { yen: -480, lapar: 65, mental: 12, energi: 6 });
          saveGame(s);
          this.showToast('Koki Ramen: "Irasshai!" Shoyu Ramen panas langsung menghangatkan perut! (+65 Kenyang, +12 Mental)');
          this.callbacks.onBubble('Oishii! Ramen hangatnya mantap! 🍜');
          this.render();
        }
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
        this.showToast('Membaca papan menu kayu: Shoyu, Miso, dan Shio Ramen! (+4 XP Bahasa)');
        this.callbacks.onBubble('Kelihatan enak semua 🍜');
        this.render();
        break;
      case 'bakery_buy':
        if (s.yen < 180) {
          cozyAudio.playAwkward();
          this.showToast('Saldo kurang — butuh ¥180 untuk membeli Melonpan hangat.');
        } else {
          cozyAudio.playSuccess();
          applyStatDelta(s, { yen: -180, lapar: 30, mental: 8 });
          saveGame(s);
          this.showToast('Penjual Roti: "Terima kasih!" Melonpan hangat & renyah dinikmati! (+30 Kenyang, +8 Mental)');
          this.callbacks.onBubble('Wangi roti manisnya! 🥐');
          this.render();
        }
        break;
      case 'bakery_staff':
        cozyAudio.playTap();
        this.showToast('Penjual Roti: "Selamat datang! Roti melonpan baru keluar dari oven setiap pagi."');
        this.callbacks.onBubble('Wangi banget tokonya! 🍞');
        break;
      case 'sento_bath':
        if (s.yen < 450) {
          cozyAudio.playAwkward();
          this.showToast('Saldo kurang — butuh ¥450 untuk tiket masuk Pemandian Sento.');
        } else {
          cozyAudio.playSuccess();
          applyStatDelta(s, { yen: -450, energi: 35, mental: 22, kesehatan: 14 });
          saveGame(s);
          this.showToast('Berendam air panas di Sento (銭湯) menghilangkan pegal! (+35 Energi, +22 Mental, +14 Sehat)');
          this.callbacks.onBubble('Lega banget habis berendam! ♨️');
          this.render();
        }
        break;
      case 'sento_staff':
        cozyAudio.playTap();
        this.showToast('Penjaga Sento: "Irasshaimase! Bilas badan dulu sebelum masuk bak air panas ya."');
        this.callbacks.onBubble('Siap, terima kasih! ♨️');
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
    const baseYen = 900;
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
          <div class="badge-proto">v0.9 · Sentuhan Hangat, 6 Mini-Game Taktil & 13 Interior · Episode Jepang</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-sm" data-action="toggle-bgm">${this.state.bgmEnabled ? '🎵 BGM: Hidup' : '🎵 BGM: Mati'}</button>
            <button class="btn btn-sm" data-action="toggle-sound">${this.state.soundEnabled ? '🔊 SFX: Hidup' : '🔇 SFX: Mati'}</button>
          </div>
        </div>

        <div class="title-hero">
          <span class="title-jp-stamp">日本での第一歩 · MERANTAU SIMULATOR</span>
          <h1>Merantau: Hari Pertama di Jepang</h1>
          <p>
            Simulasi kehidupan perantau dengan bahasa lokal dari nol. Jalani rute <strong>Pekerja</strong> atau
            <strong>Freelance</strong>, bantu <strong>Jam Ramai Ramen</strong>, racik warna Jepang, temui <strong>4 Kucing Sakura</strong>, dan kuasai <strong>60 kosakata Jepang nyata</strong>.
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
    const sel = this.selectedPathDraft;
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal">
          <div class="modal-header">
            <div>
              <h2>${this.state.playerName} mau menempuh jalur apa?</h2>
              <p class="modal-subtitle">Masing-masing punya minigame, cerita mentor, dan ritme penghasilan berbeda. Bisa diubah nanti lewat Laptop.</p>
            </div>
          </div>

          <div class="cards-grid-2">
            <button class="choice-card ${sel === 'pekerja' ? 'selected' : ''}" data-action="pick-path" data-path="pekerja">
              <div class="choice-card-icon">📦</div>
              <h3>Jalur Pekerja (Shift Gudang)</h3>
              <p>Menyortir paket bertulisan Kanji bersama <strong>Senpai Sato</strong>. Gaji stabil tiap shift dan peluang tanggung jawab baru.</p>
              <div class="choice-tag">Minigame Sortir 4 Paket · Gaji Stabil</div>
            </button>

            <button class="choice-card ${sel === 'freelance' ? 'selected' : ''}" data-action="pick-path" data-path="freelance">
              <div class="choice-card-icon">💻</div>
              <h3>Jalur Freelance (Kreatif)</h3>
              <p>Menyusun desain & proyek dari brief bahasa Jepang milik <strong>Ibu Tanaka</strong> & klien lokal. Jam fleksibel dengan bayaran tinggi.</p>
              <div class="choice-tag">Minigame Susun Brief · Bayaran Besar</div>
            </button>
          </div>

          <div class="modal-footer">
            <span style="font-size:12.5px;color:var(--ink-soft);">Sewa kamar pertama (家賃 ¥${this.state.rentAmount.toLocaleString('id-ID')}) jatuh tempo Hari ${this.state.rentDueDay}.</span>
            <button class="btn btn-primary" data-action="confirm-path" ${sel === 'belum_pilih' ? 'disabled' : ''}>
              ${sel === 'belum_pilih' ? 'Pilih salah satu dulu' : 'Mulai Hari Pertama →'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  private getTodayNotepadTasks(): { icon: string; text: string; target: string }[] {
    const s = this.state;
    const tasks: { icon: string; text: string; target: string }[] = [];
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

  private renderHUD(): string {
    const s = this.state;
    const langInfo = getLanguageLevel(s.stats.bahasaXp);
    const dayName = DAY_NAMES[(s.day - 1) % 7];
    const tInfo = TIME_LABELS[s.timeBlock];
    const weatherIcon = s.weather === 'hujan' ? '🌧️' : tInfo.icon;
    const unreadCount = s.messages.filter((m) => m.unread).length;
    const notepadTasks = this.getTodayNotepadTasks();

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

    const hintMsg = isTown
      ? 'Ketuk jalan, jembatan sungai, atau gedung mana pun untuk masuk & eksplorasi kota. Tekan E di depan pintu.'
      : buildingDef
        ? `Di dalam ${buildingDef.name} (${buildingDef.jpName}). Ketuk objek/NPC untuk berinteraksi, atau pintu untuk keluar ke kota.`
        : s.tutorialStep === 0
          ? 'Ketuk lingkaran kuning di lantai atau tekan WASD untuk berjalan.'
          : s.tutorialStep === 1
            ? 'Ketuk furnitur (Meja, Dapur, Papan, Pintu keluar ke Kota) atau tekan E saat dekat.'
            : s.weather === 'hujan'
              ? `🌧️ Hari hujan di Tokyo · Sewa 家賃 ¥${s.rentAmount.toLocaleString('id-ID')} jatuh tempo Hari ${s.rentDueDay}.`
              : `Sewa 家賃 ¥${s.rentAmount.toLocaleString('id-ID')} (Hari ${s.rentDueDay}) · Jalur: ${s.path === 'pekerja' ? 'Pekerja' : 'Freelance'}.`;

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
              <button class="lang-pill" data-action="open-vocab" title="Buka Buku Kosakata Jepang">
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
              s.screen === 'playing'
                ? `<div class="notepad-card">
                    <button class="notepad-head" data-action="toggle-notepad">
                      <span>📝 Hari ini</span>
                      <span>${this.notepadCollapsed ? '▸' : '▾'}</span>
                    </button>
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
        <div class="hint-banner">
          <span>${isTown ? '🗺️' : buildingDef ? '🏢' : '💡'}</span>
          <span>${hintMsg}</span>
        </div>

        <div class="dock-actions">
          <button class="btn btn-sm" data-action="open-phone">
            📱 Ponsel ${unreadCount > 0 ? `<span class="unread-dot">${unreadCount}</span>` : ''}
          </button>
          <button class="btn btn-sm" data-action="open-vocab">📖 Kosakata</button>
          <button class="btn btn-sm" data-action="open-diary">📔 Jurnal</button>
          <button class="btn btn-sm" data-action="open-town-map">🗺️ Peta</button>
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
      case 'code_import':
        return this.renderCodeImportModal();
      case 'konbini_shop':
        return this.renderKonbiniShopModal(m.translated);
      case 'konbini_cashier':
        return renderKonbiniCashierHTML(this.state, m);
      case 'parcel_sort':
        return renderParcelSortHTML(this.state, m);
      case 'freelance_builder':
        return renderFreelanceBuilderHTML(this.state, m);
      case 'flashcard_quiz':
        return renderFlashcardQuizHTML(m);
      case 'ramen_rush':
        return renderRamenRushHTML(this.state, m);
      case 'color_mix':
        return renderColorMixHTML(this.state, m);
      case 'story_event':
        return renderStoryEventHTML(this.state, m);
      case 'event_notice':
        return `
          <div class="modal-backdrop">
            <div class="parchment-modal" style="max-width:480px;">
              <div class="modal-header">
                <h2>${m.icon} ${m.title}</h2>
              </div>
              <p style="font-size:15px;line-height:1.6;">${m.body}</p>
              <div class="modal-footer">
                <span></span>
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
            <button class="btn btn-primary option-btn" data-action="start-flashcard">
              🃏 Latihan Flashcard Bahasa Jepang — 3 Soal (+15–30 XP Bahasa, buka kosakata, -10 Energi)
            </button>
            <button class="btn btn-sage option-btn" data-action="start-color-mix">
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
    const mentorName = s.path === 'freelance' ? 'Ibu Tanaka (Klien Kafe)' : 'Senpai Sato (Gudang)';
    const rank = getCareerRankInfo(s.path, s.workCount);
    const streakBonus = getStreakBonusYen(s.workStreak);

    return `
      <div class="modal-backdrop">
        <div class="parchment-modal">
          <div class="modal-header">
            <div>
              <h2>📌 Papan Tagihan, Karier, Relasi & Dekorasi</h2>
              <p class="modal-subtitle">Evaluasi Bab 1 pada Hari 15 · Kiriman ke Ibu (仕送り): ¥${s.totalRemittedYen.toLocaleString('id-ID')}</p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          <div class="jp-dialogue-box">
            <div class="jp-speaker">Kertas Tagihan Apartemen</div>
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
              ${formatVocabChipHTML(s, 'yachin')}
              <div style="font-size:15px;font-weight:900;color:var(--coral);">
                ¥${s.rentAmount.toLocaleString('id-ID')} · ${daysLeft} hari lagi
              </div>
            </div>
          </div>

          <div class="rank-banner">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
              <span>🏅 <strong>Jenjang Karier: Rank ${rank.rank} — ${rank.label}</strong> (${rank.jpTitle})</span>
              <span style="font-weight:900;color:var(--sage);">Bonus: +¥${rank.bonusYen.toLocaleString('id-ID')}/kerja</span>
            </div>
            <div style="font-size:12px;margin-top:4px;color:var(--ink-soft);">
              Total selesai: <strong>${s.workCount}×</strong>${rank.nextCount ? ` (butuh ${rank.nextCount}× untuk Rank ${rank.rank + 1})` : ' (Rank Maksimal Bab 1!)'} ·
              Streak: <strong>${s.workStreak} hari</strong>${streakBonus > 0 ? ` (+¥${streakBonus.toLocaleString('id-ID')} bonus konsistensi)` : ''}
            </div>
          </div>

          <h3 style="margin:10px 0 6px;font-size:15px;">📋 Jurnal Misi Bab 1 (Menuju Ending Terbaik)</h3>
          <div class="jp-dialogue-box" style="padding:10px 14px;font-size:13.5px;line-height:1.7;">
            <div>${s.registeredAddress ? '✅' : '⬜'} Daftar Domisili (住民票) & Asuransi (保険証) di <strong>Balai Kota</strong></div>
            <div>${s.hasIcCard ? '✅' : '⬜'} Buat Kartu IC Kereta (切符) di <strong>Stasiun Sakura</strong></div>
            <div>${s.learnedVocab.length >= 20 ? '✅' : '⬜'} Kumpulkan minimal 20 kosakata Jepang (${s.learnedVocab.length}/20)</div>
            <div>${s.totalRemittedYen >= 3000 ? '✅' : '⬜'} Kirim uang pertama (仕送り ¥3.000) ke Ibu di Indonesia</div>
            <div>${s.bonds.kenji >= 45 ? '✅' : '⬜'} Akrab dengan Kenji di Taman Sakura (${s.bonds.kenji}/45)</div>
            <div>${rank.rank >= 2 ? '✅' : '⬜'} Naik ke minimal Rank 2 Karier (${s.workCount}/3 kali kerja)</div>
          </div>

          <h3 style="margin:12px 0 6px;font-size:15px;">🤝 Lingkaran Relasi (4 NPC Utama)</h3>
          <div class="bond-grid">
            <div class="bond-card">
              <div class="bond-head"><span>🧑🏻 Kenji (Tetangga)</span><small>${getBondLabel(s.bonds.kenji)}</small></div>
              <div class="progress-bar-wrap" style="height:8px;"><div class="progress-bar-fill" style="width:${s.bonds.kenji}%"></div></div>
            </div>
            <div class="bond-card">
              <div class="bond-head"><span>${s.path === 'freelance' ? '👩🏻' : '👨🏻'} ${mentorName}</span><small>${getBondLabel(s.bonds.mentor)}</small></div>
              <div class="progress-bar-wrap" style="height:8px;"><div class="progress-bar-fill" style="width:${s.bonds.mentor}%"></div></div>
            </div>
            <div class="bond-card">
              <div class="bond-head"><span>❤️ Ibu (Indonesia)</span><small>${getBondLabel(s.bonds.ibu)}</small></div>
              <div class="progress-bar-wrap" style="height:8px;"><div class="progress-bar-fill" style="width:${s.bonds.ibu}%"></div></div>
            </div>
            <div class="bond-card">
              <div class="bond-head"><span>👵🏻 Obaachan Hana</span><small>${getBondLabel(s.bonds.hana)}</small></div>
              <div class="progress-bar-wrap" style="height:8px;"><div class="progress-bar-fill" style="width:${s.bonds.hana}%"></div></div>
            </div>
          </div>

          <h3 style="margin:14px 0 6px;font-size:15px;">🛋️ Beli Dekorasi Kamar (Muncul langsung di ruangan!)</h3>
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

  private renderTownMapModal(): string {
    const f = this.mapFilter;
    const matchesFilter = (lm: TownLandmark): boolean => {
      if (f === 'all') return true;
      if (f === 'kerja') return ['warehouse', 'cafe', 'ramen', 'postoffice'].includes(lm.kind);
      if (f === 'makan') return ['konbini', 'ramen', 'bakery', 'vending', 'cafe'].includes(lm.kind);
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

    return `
      <div class="modal-backdrop">
        <div class="parchment-modal">
          <div class="modal-header">
            <div>
              <h2>🗺️ Peta Cepat Lingkungan Sakura</h2>
              <p class="modal-subtitle">Bisa dibuka dari mana saja — Raka akan keluar otomatis & berjalan ke lokasi pilihanmu.</p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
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
              .map(
                (lm) => `
                <button class="choice-card" data-action="town-walk-to" data-lm="${lm.id}">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-size:24px;">${lm.icon}</span>
                    <span style="font-size:12px;font-weight:800;color:var(--teal);">${lm.jpSign}</span>
                  </div>
                  <h3>${lm.name}</h3>
                  <p>${lm.actionLabel}</p>
                </button>
              `
              )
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
        <div class="parchment-modal" style="max-width:540px;">
          <div class="modal-header">
            <div>
              <h2>🥤 ${knownMachine ? 'Mesin Penjual Otomatis (自動販売機)' : '自動販売機'}</h2>
              <p class="modal-subtitle">Saldo: <strong>¥${s.yen.toLocaleString('id-ID')}</strong> · Mesin minuman bercahaya di pinggir jalan Jepang.</p>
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
            <button class="btn option-btn" data-action="vending-buy" data-drink="ocha" ${s.yen < 140 ? 'disabled' : ''}>
              🍵 [Merah] ${JP_VOCAB.ocha.jp} — <strong>¥140</strong> (+12 Mental, +10 Energi, +6 Sehat)
            </button>
            <button class="btn option-btn" data-action="vending-buy" data-drink="milk" ${s.yen < 160 ? 'disabled' : ''}>
              🥛 [Biru] ${JP_VOCAB.gyuunyuu.jp} — <strong>¥160</strong> (+16 Kenyang, +12 Energi, +8 Sehat)
            </button>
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
              <button class="btn btn-primary option-btn" data-action="cafe-coffee" ${s.yen < 350 ? 'disabled' : ''}>
                ☕ Pesan Kopi Hangat & Ngobrol Singkat (¥350 · +14 Mental, +12 Energi, +8 XP Bahasa)
              </button>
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
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal">
          <div class="modal-header">
            <div>
              <h2>📖 Buku Catatan Kosakata Jepang</h2>
              <p class="modal-subtitle">${lang.title} · ${s.learnedVocab.length} dari ${JP_VOCAB_LIST.length} kosakata Bab 1 tercatat</p>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <button class="btn btn-sm btn-primary" data-action="start-flashcard">🃏 Latihan Flashcard</button>
              <button class="btn btn-sm" data-action="close-modal">✕</button>
            </div>
          </div>

          <div class="progress-bar-wrap">
            <div class="progress-bar-fill" style="width:${lang.progressPct}%"></div>
          </div>

          <div class="vocab-grid">
            ${JP_VOCAB_LIST.map((v) => {
              const known = isVocabUnderstood(s, v.id);
              return `
                <div class="vocab-note ${known ? '' : 'locked'}">
                  <div class="vocab-note-cat">${v.category}</div>
                  <div class="jp-kanji">${v.jp}</div>
                  ${
                    known
                      ? `<div style="font-size:12.5px;font-weight:800;color:var(--sage);">${v.romaji}</div>
                         <div style="font-size:12.5px;color:var(--ink-soft);margin-top:2px;">${v.meaning}</div>`
                      : `<div style="font-size:12px;color:var(--ink-soft);font-style:italic;">Belum ditemui — eksplorasi kota, minigame, atau Latihan Flashcard.</div>`
                  }
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  private renderDiaryModal(): string {
    const s = this.state;
    const rank = getCareerRankInfo(s.path, s.workCount);
    const isCats = this.diaryTab === 'cats';
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:600px;">
          <div class="modal-header">
            <div>
              <h2>📔 Buku Harian & Album Kucing ${s.playerName}</h2>
              <p class="modal-subtitle">
                Hari ${s.day} · ${s.diaryEntries.length} catatan · 🐾 ${s.catsFound.length}/4 Kucing · Rank ${rank.rank} (${rank.label})
              </p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          <div class="map-filter-bar">
            <button class="btn btn-sm ${!isCats ? 'btn-primary' : ''}" data-action="diary-tab" data-tab="notes">
              📔 Catatan Harian (${s.diaryEntries.length})
            </button>
            <button class="btn btn-sm ${isCats ? 'btn-primary' : ''}" data-action="diary-tab" data-tab="cats">
              🐾 Album Kucing Sakura (${s.catsFound.length}/4)
            </button>
          </div>

          ${
            isCats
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
              ${isCats ? 'Kucing Sakura bisa langsung dikunjungi lewat 🗺️ Peta → Santai & Kucing.' : 'Setiap momen penting, promosi karier, & pertemuan kucing tercatat otomatis di sini.'}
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
    const info =
      s.endingReached === 'rumah_kedua'
        ? {
            icon: '🌸🏠',
            title: 'Secret Ending: Rumah Kedua di Lingkungan Sakura!',
            body: `Pencapaian sempurna! Di Hari 15, kamu resmi terdaftar sebagai warga Sakura (住民票 & 保険証), menguasai ${lang.title}, menabung ¥${s.yen.toLocaleString('id-ID')}, dan telah mengirim ¥${s.totalRemittedYen.toLocaleString('id-ID')} ke Ibu di Indonesia. Kenji, Obaachan Hana, Pak Ekiin, dan mentormu menyambutmu hangat—Jepang bukan lagi negeri asing, melainkan rumah kedua yang penuh harapan!`,
          }
        : s.endingReached === 'bintang_karier'
          ? {
              icon: '🌟',
              title: `Ending Spesial Karier: Bintang Baru (${rank.label})!`,
              body: `Dedikasimu luar biasa! Kamu menembus Rank 3 (${rank.jpTitle}) dengan ${s.workCount}× pekerjaan selesai dan tabungan ¥${s.yen.toLocaleString('id-ID')}. ${
                s.path === 'freelance'
                  ? 'Ibu Tanaka dan pemilik Toko Buku Aoyama resmi merekomendasikan studio desainmu ke seluruh pertokoan Sakura!'
                  : 'Senpai Sato resmi menawarimu kontrak tetap sebagai Koordinator Shift di Gudang Logistik!'
              }`,
            }
          : s.endingReached === 'mandiri'
            ? {
                icon: '🌸',
                title: 'Ending 1: Mandiri di Negeri Sakura (Bab 1 Tuntas!)',
                body: `Luar biasa! Di akhir minggu kedua, kamu sudah mencapai ${lang.title} dengan tabungan ¥${s.yen.toLocaleString('id-ID')}${s.totalRemittedYen > 0 ? ` dan bahkan sudah mengirim ¥${s.totalRemittedYen.toLocaleString('id-ID')} ke Ibu di Indonesia` : ''}. Kenji dan mentor kerjamu kini percaya penuh padamu—kamu siap melangkah ke Bab 2!`,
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
        <div class="parchment-modal" style="max-width:580px;">
          <div class="modal-header">
            <h2>${info.icon} ${info.title}</h2>
          </div>
          <p style="font-size:15px;line-height:1.6;">${info.body}</p>
          <div class="jp-dialogue-box">
            <strong>Ringkasan Perjalanan (${s.path === 'pekerja' ? 'Jalur Pekerja' : 'Jalur Freelance'} · Rank ${rank.rank} ${rank.label}):</strong>
            <div style="margin-top:6px;font-size:13.5px;display:flex;flex-wrap:wrap;gap:12px;">
              <span>📅 Hari ${s.day}</span>
              <span>💴 ¥${s.yen.toLocaleString('id-ID')}</span>
              <span>💌 Kirim: ¥${s.totalRemittedYen.toLocaleString('id-ID')}</span>
              <span>📖 ${s.learnedVocab.length}/${JP_VOCAB_LIST.length} Kosakata</span>
              <span>📔 ${s.diaryEntries.length} Catatan Jurnal</span>
              <span>🤝 Kenji: ${getBondLabel(s.bonds.kenji)}</span>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn" data-action="continue-sandbox">Lanjut Eksplorasi Bebas</button>
            <button class="btn btn-primary" data-action="reset-game">🔄 Main Ulang (Coba Jalur Lain)</button>
          </div>
        </div>
      </div>
    `;
  }

  private bindEvents(): void {
    this.root.querySelectorAll<HTMLElement>('[data-action]').forEach((el) => {
      el.onclick = () => {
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
      case 'confirm-path': {
        if (this.selectedPathDraft === 'belum_pilih') return;
        cozyAudio.playSuccess();
        s.path = this.selectedPathDraft;
        s.screen = 'playing';
        learnVocab(s, 'shinjin');
        addDiaryEntry(s, {
          icon: s.path === 'pekerja' ? '📦' : '💻',
          title: s.path === 'pekerja' ? 'Memilih Jalur Pekerja Gudang' : 'Memilih Jalur Freelance Kreatif',
          note:
            s.path === 'pekerja'
              ? 'Memulai perjalanan sebagai pemagang baru (新人) di Gudang Logistik bersama Senpai Sato.'
              : 'Memulai perjalanan sebagai desainer lepas bersama klien lokal Ibu Tanaka di Kafe Kissa.',
        });
        saveGame(s);
        this.callbacks.onBubble('Hari 1 di Jepang! Semangat!');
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
        const xpGain = hasPoster ? 23 : 18;
        applyStatDelta(s, { energi: -15, bahasaXp: xpGain, mental: 3 });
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
        applyStatDelta(s, {
          lapar: rec.hungerRestore,
          kesehatan: rec.healthDelta,
          mental: rec.mentalDelta,
          bahasaXp: 8,
        });
        addDiaryEntry(s, {
          icon: rec.icon,
          title: `Masak Sendiri (自炊): ${rec.name}`,
          note: rec.description,
        });
        saveGame(s);
        this.showToast(`🍳 Memasak ${rec.name}! +${rec.hungerRestore} Kenyang, +${rec.healthDelta} Sehat, +${rec.mentalDelta} Mental`);
        this.callbacks.onBubble('Masakan sendiri 自炊 paling nikmat! 🍳');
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
        saveGame(s);
        this.showToast(`${dec.name} terpasang di kamar! +${dec.mentalBonus} Mental`);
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
      case 'answer-cashier': {
        if (this.activeModal?.type !== 'konbini_cashier') return;
        this.stopCashierTimer();
        const opt = this.activeModal.prompt.options.find((o) => o.id === el.dataset.opt);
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
          mental: opt.mentalDelta ?? 0,
          bahasaXp: (opt.xpDelta ?? 10) + (this.activeModal.discounted ? 4 : 0),
        });
        if (opt.isCorrect) cozyAudio.playSuccess();
        else cozyAudio.playAwkward();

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
        const wrap = advanceTimeBlock(s);
        this.closeModal();
        this.callbacks.onBubble('Belanjaan aman di tas 🍙');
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
          // Shuffle 4 parcels from 5-label pool for interactive sorting shift
          const parcels = [...PARCEL_POOL].sort(() => Math.random() - 0.5).slice(0, 4);
          this.openModal({
            type: 'parcel_sort',
            parcels,
            index: 0,
            correctCount: 0,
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
          this.activeModal.lastFeedback = `✅ Paket "${parcel.labelJp}" (${JP_VOCAB[parcel.vocabId].meaning}) ditaruh di rak yang tepat!`;
        } else {
          cozyAudio.playAwkward();
          this.activeModal.lastFeedback = `😅 Salah rak! "${parcel.labelJp}" artinya: ${JP_VOCAB[parcel.vocabId].meaning}.`;
        }

        if (this.activeModal.index < this.activeModal.parcels.length - 1) {
          this.activeModal.index += 1;
          this.activeModal.translatedCurrent = false;
        } else {
          // Finalize shift payout + Career Rank & Streak Bonus
          const prog = recordWorkCompletion(s);
          const ratio = this.activeModal.correctCount / this.activeModal.parcels.length;
          const baseYen = Math.round(3000 + ratio * 2200);
          const yen = baseYen + prog.rankInfo.bonusYen + prog.streakBonusYen;
          const xp = Math.round(12 + ratio * 12);
          const bond = (ratio >= 0.75 ? 12 : 4) + (s.workStreak >= 2 ? 2 : 0);
          const bonusParts: string[] = [];
          if (prog.rankInfo.bonusYen > 0) {
            bonusParts.push(`Bonus Rank ${prog.rankInfo.rank} (+¥${prog.rankInfo.bonusYen.toLocaleString('id-ID')})`);
          }
          if (prog.streakBonusYen > 0) {
            bonusParts.push(`Streak ${s.workStreak} hari (+¥${prog.streakBonusYen.toLocaleString('id-ID')})`);
          }
          const summary =
            ratio === 1
              ? 'Sempurna! Semua 4 paket tersortir tanpa cacat. Senpai Sato tersenyum bangga: "Otsukaresama desu!"'
              : ratio >= 0.5
                ? 'Cukup baik! Senpai Sato mencatat beberapa label Kanji penting untukmu besok.'
                : 'Shift hari ini cukup melelahkan karena banyak salah baca stiker, tapi sekarang kamu sudah hafal labelnya!';
          learnVocab(s, 'otsukaresama');
          applyStatDelta(s, {
            yen,
            bahasaXp: xp,
            energi: -34,
            lapar: -24,
            mental: ratio >= 0.75 ? 6 : -4,
            bondMentor: bond,
          });
          s.workedToday = true;
          const stampInfo = advanceStampCard(s);
          this.activeModal.finished = {
            yen,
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
            ? 'Semua spesifikasi sesuai brief Jepang! Klien sangat terkesan dengan ketelitianmu dan langsung transfer penuh.'
            : matched >= 2
              ? 'Sebagian besar sudah tepat! Ada 1 detail kecil yang perlu dipoles, namun klien tetap mengapresiasi usahamu.'
              : 'Waduh, beberapa permintaan bahasa Jepang terlewat! Klien meminta revisi dengan potongan bayaran, jadi pelajaran penting.';

        b.vocabIds.forEach((vid) => learnVocab(s, vid));
        applyStatDelta(s, {
          yen,
          bahasaXp: xp,
          energi: -b.energyCost,
          lapar: -b.hungerCost,
          mental: matched === total ? 8 : -5,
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
        const wrap = advanceTimeBlock(s);
        this.closeModal();
        this.callbacks.onBubble('Otsukaresama desu! 💴');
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

        cozyAudio.playSuccess();
        if (ch.deltas) applyStatDelta(s, ch.deltas);
        const learnedIds: string[] = [];
        (ch.learnVocabIds ?? []).forEach((vid) => {
          learnVocab(s, vid);
          learnedIds.push(vid);
        });
        if (this.activeModal.event.location === 'morning' && !s.seenEvents.includes(this.activeModal.event.id)) {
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
        };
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
        applyStatDelta(s, { mental: 18, bondIbu: 12 });
        saveGame(s);
        this.showToast('Ngobrol hangat dengan Ibu di Indonesia. +18 Mental ❤️');
        this.callbacks.onBubble('Kangen rumah terobati ❤️');
        this.render();
        break;
      }
      case 'remit-home': {
        if (s.yen < 3000) return;
        cozyAudio.playSuccess();
        learnVocab(s, 'shiokuri');
        applyStatDelta(s, { yen: -3000, remitYen: 3000, mental: 16, bondIbu: 20, bahasaXp: 8 });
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
        this.showToast('Berhasil mengirim ¥3.000 (仕送り) ke Ibu! +16 Mental');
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
        cozyAudio.playTap();
        s.endingReached = null;
        s.rentDueDay = s.day + 7;
        saveGame(s);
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
        const drink = el.dataset.drink;
        if (drink === 'ocha' && s.yen >= 140) {
          cozyAudio.playSuccess();
          applyStatDelta(s, { yen: -140, mental: 12, energi: 10, kesehatan: 6, bahasaXp: 6 });
          learnVocab(s, 'ocha');
          learnVocab(s, 'jidouhanbaiki');
          saveGame(s);
          this.closeModal();
          this.showToast('Tegukan teh hijau hangat di pinggir jalan! (+12 Mental, +10 Energi)');
          this.callbacks.onBubble('Teh hangatnya nikmat! 🍵');
        } else if (drink === 'milk' && s.yen >= 160) {
          cozyAudio.playSuccess();
          applyStatDelta(s, { yen: -160, lapar: 16, energi: 12, kesehatan: 8, bahasaXp: 6 });
          learnVocab(s, 'gyuunyuu');
          learnVocab(s, 'jidouhanbaiki');
          saveGame(s);
          this.closeModal();
          this.showToast('Susu dingin segar dari vending machine! (+16 Kenyang, +12 Energi)');
          this.callbacks.onBubble('Segarnya susu dingin! 🥛');
        }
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
      case 'notepad-task': {
        const target = el.dataset.target;
        if (!target) return;
        cozyAudio.playTap();
        if (target === 'open_cats') {
          this.diaryTab = 'cats';
          this.openModal({ type: 'diary' });
        } else {
          this.callbacks.onQuickWalkTo(target);
        }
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
        const tab = el.dataset.tab as 'notes' | 'cats' | undefined;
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
        applyStatDelta(s, { mental: choice.mentalDelta });
        saveGame(s);
        this.showToast(`Membalas grup teman! (+${choice.mentalDelta} Mental 💬)`);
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
