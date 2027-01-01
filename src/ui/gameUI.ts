import type { CareerPath, GameState } from '../types/game';
import {
  CASHIER_PROMPTS,
  DECOR_CATALOG,
  FREELANCE_BRIEFS,
  INTRO_SLIDES,
  KONBINI_PRODUCTS,
  PARCEL_POOL,
} from '../packs/jp/scenarios';
import { CLINIC_EVENT, PARK_ENCOUNTERS } from '../packs/jp/storyEvents';
import { JP_VOCAB, JP_VOCAB_LIST } from '../packs/jp/vocab';
import {
  formatSentenceWithVocab,
  formatVocabChipHTML,
  getLanguageLevel,
  isVocabUnderstood,
  learnVocab,
} from '../engine/languageSystem';
import {
  advanceTimeBlock,
  applyStatDelta,
  clearSave,
  createInitialState,
  DAY_NAMES,
  exportSaveCode,
  getBondLabel,
  getPendingMorningEvent,
  importSaveCode,
  loadGame,
  saveGame,
  sleepToNextDay,
  TIME_LABELS,
} from '../engine/state';
import { cozyAudio } from '../engine/audio';
import {
  renderFreelanceBuilderHTML,
  renderKonbiniCashierHTML,
  renderParcelSortHTML,
  renderStoryEventHTML,
  type FreelanceBuilderModalState,
  type KonbiniCashierModalState,
  type ParcelSortModalState,
  type StoryEventModalState,
} from './minigames';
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
  | { type: 'code_import' }
  | { type: 'konbini_shop'; translated: boolean }
  | KonbiniCashierModalState
  | ParcelSortModalState
  | FreelanceBuilderModalState
  | StoryEventModalState
  | { type: 'event_notice'; title: string; body: string; icon: string };

export interface UICallbacks {
  onBubble: (text: string) => void;
  onStateReplaced: (newState: GameState) => void;
  onQuickWalkTo: (objId: string) => void;
}

export class GameUI {
  private root: HTMLElement;
  private state: GameState;
  private callbacks: UICallbacks;
  public activeModal: ActiveModal = null;
  private toastText: string | null = null;
  private toastTimer: number | null = null;
  private cashierInterval: number | null = null;
  private selectedPathDraft: CareerPath = 'belum_pilih';

  constructor(root: HTMLElement, state: GameState, callbacks: UICallbacks) {
    this.root = root;
    this.state = state;
    this.callbacks = callbacks;
    this.render();
  }

  public setStateRef(state: GameState): void {
    this.state = state;
    this.stopCashierTimer();
    this.render();
  }

  public openModal(modal: ActiveModal): void {
    this.stopCashierTimer();
    this.activeModal = modal;
    cozyAudio.playTap();
    this.render();
    if (modal?.type === 'konbini_cashier' && !modal.result) {
      this.startCashierTimer();
    }
  }

  public closeModal(): void {
    this.stopCashierTimer();
    this.activeModal = null;
    this.render();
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
          <div class="badge-proto">v0.3 · Edisi Ilustrasi · Episode Jepang</div>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-sm" data-action="toggle-sound">${this.state.soundEnabled ? '🔊 Suara: Hidup' : '🔇 Suara: Mati'}</button>
          </div>
        </div>

        <div class="title-hero">
          <span class="title-jp-stamp">日本での第一歩 · MERANTAU SIMULATOR</span>
          <h1>Merantau: Hari Pertama di Jepang</h1>
          <p>
            Simulasi kehidupan perantau dengan bahasa lokal dari nol. Jalani rute <strong>Pekerja</strong> atau
            <strong>Freelance</strong>, hadapi kasir <em>konbini</em>, bangun relasi dengan tetangga & mentor, dan pelajari 30 kosakata Jepang nyata.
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

  private renderHUD(): string {
    const s = this.state;
    const langInfo = getLanguageLevel(s.stats.bahasaXp);
    const dayName = DAY_NAMES[(s.day - 1) % 7];
    const tInfo = TIME_LABELS[s.timeBlock];
    const weatherIcon = s.weather === 'hujan' ? '🌧️' : tInfo.icon;
    const unreadCount = s.messages.filter((m) => m.unread).length;

    const gauges = [
      { icon: HUD_SVG.hunger, label: 'Lapar', val: s.stats.lapar, color: '#e59a3c' },
      { icon: HUD_SVG.energy, label: 'Energi', val: s.stats.energi, color: '#f0c43c' },
      { icon: HUD_SVG.mental, label: 'Mental', val: s.stats.mental, color: '#5fa378' },
      { icon: HUD_SVG.health, label: 'Sehat', val: s.stats.kesehatan, color: '#d86655' },
      { icon: HUD_SVG.language, label: 'Bahasa', val: langInfo.progressPct, color: '#3b8da8' },
    ];

    const hintMsg =
      s.tutorialStep === 0
        ? 'Ketuk lingkaran kuning di lantai atau tekan WASD untuk berjalan.'
        : s.tutorialStep === 1
          ? 'Ketuk furnitur (Meja, Dapur, Papan, Pintu) atau tekan E saat dekat untuk berinteraksi.'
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

        <div class="hud-right">
          <button class="btn btn-icon" data-action="toggle-sound" title="Suara">${s.soundEnabled ? '🔊' : '🔇'}</button>
          <div class="calendar-card">
            <div class="calendar-top">
              <span>${dayName}</span>
              <span>${s.weather === 'hujan' ? 'HUJAN' : 'CERAH'}</span>
            </div>
            <div class="calendar-body">
              <span>${weatherIcon} ${tInfo.label}</span>
              <span>${tInfo.clock}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="hud-bottom">
        <div class="hint-banner">
          <span>💡</span>
          <span>${hintMsg}</span>
        </div>

        <div class="dock-actions">
          <button class="btn btn-sm" data-action="open-phone">
            📱 Ponsel ${unreadCount > 0 ? `<span class="unread-dot">${unreadCount}</span>` : ''}
          </button>
          <button class="btn btn-sm" data-action="open-vocab">📖 Kosakata</button>
          <button class="btn btn-sm btn-primary" data-action="walk-door">🚪 Keluar Kota</button>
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
      case 'phone':
        return this.renderPhoneModal();
      case 'vocab':
        return this.renderVocabModal();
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
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal">
          <div class="modal-header">
            <div>
              <h2>💻 Meja Belajar & Laptop</h2>
              <p class="modal-subtitle">Level Bahasa Jepang: <strong>${lang.title}</strong> (${this.state.stats.bahasaXp} XP)</p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          <div class="progress-bar-wrap">
            <div class="progress-bar-fill" style="width:${lang.progressPct}%"></div>
          </div>

          <div class="option-list">
            <button class="btn btn-sage option-btn" data-action="study-jp">
              📚 Belajar Bahasa Jepang & Catat Kosakata (+${hasPoster ? 23 : 18} XP Bahasa, buka 1 kosakata baru, -15 Energi)
            </button>
            ${
              this.state.path === 'freelance'
                ? `<button class="btn btn-primary option-btn" data-action="start-work" ${this.state.workedToday ? 'disabled' : ''}>
                    🎨 ${this.state.workedToday ? 'Sudah menyelesaikan proyek hari ini' : 'Buka Brief Klien Freelance (Minigame Susun Spesifikasi)'}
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
    const inv = this.state.inventory.filter((i) => i.qty > 0);
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:540px;">
          <div class="modal-header">
            <div>
              <h2>🍚 Rice Cooker & Dapur Mini</h2>
              <p class="modal-subtitle">Tingkat Kenyang: ${this.state.stats.lapar}% · Kesehatan: ${this.state.stats.kesehatan}%</p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          ${
            inv.length === 0
              ? `<p style="font-size:14px;color:var(--ink-soft);">Stok makanan di kamar habis! Pergilah ke <strong>Konbini</strong> lewat pintu keluar untuk membeli makanan atau bahan masak.</p>`
              : `<div class="option-list">
                  ${inv
                    .map(
                      (item) => `
                      <button class="btn option-btn" data-action="eat-item" data-item="${item.id}">
                        🍽️ Makan / Masak <strong>${item.name}</strong> (Sisa: ${item.qty}) — +${item.hungerRestore} Kenyang, ${item.healthDelta >= 0 ? '+' : ''}${item.healthDelta} Sehat
                      </button>
                    `
                    )
                    .join('')}
                </div>`
          }

          <div class="modal-footer">
            <span style="font-size:12.5px;color:var(--ink-soft);">Tip: Paket sayur (野菜セット) menghasilkan 2 porsi masak hemat & sehat!</span>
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

    return `
      <div class="modal-backdrop">
        <div class="parchment-modal">
          <div class="modal-header">
            <div>
              <h2>📌 Papan Tagihan, Relasi & Dekorasi</h2>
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

          <h3 style="margin:12px 0 6px;font-size:15px;">🤝 Lingkaran Relasi</h3>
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

  private renderKonbiniShopModal(translated: boolean): string {
    const s = this.state;
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal">
          <div class="modal-header">
            <div>
              <h2>🏪 Konbini — Rak Makanan</h2>
              <p class="modal-subtitle">Saldo: <strong>¥${s.yen.toLocaleString('id-ID')}</strong> · Pilih barang untuk dibawa ke kasir.</p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          <div class="cards-grid-2">
            ${KONBINI_PRODUCTS.map((p) => {
              const v = JP_VOCAB[p.vocabId];
              const known = isVocabUnderstood(s, p.vocabId, translated);
              return `
                <button class="choice-card" data-action="pick-konbini-item" data-prod="${p.id}" ${s.yen < p.price ? 'disabled' : ''}>
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-size:28px;">${p.icon}</span>
                    <strong>¥${p.price}</strong>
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
              <p class="modal-subtitle">Pesan masuk, telepon keluarga, kirim uang (仕送り), dan kode save.</p>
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
                </div>
              `
              )
              .join('')}
          </div>

          <div class="modal-footer">
            <button class="btn btn-sm" style="color:var(--coral);" data-action="reset-game">🗑️ Mulai Ulang dari Hari 1</button>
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
            <button class="btn btn-sm" data-action="close-modal">✕</button>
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
                      : `<div style="font-size:12px;color:var(--ink-soft);font-style:italic;">Belum ditemui — eksplorasi Konbini, kerja, taman, atau belajar.</div>`
                  }
                </div>
              `;
            }).join('')}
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
    const info =
      s.endingReached === 'mandiri'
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
        <div class="parchment-modal" style="max-width:560px;">
          <div class="modal-header">
            <h2>${info.icon} ${info.title}</h2>
          </div>
          <p style="font-size:15px;line-height:1.6;">${info.body}</p>
          <div class="jp-dialogue-box">
            <strong>Ringkasan Perjalanan (${s.path === 'pekerja' ? 'Jalur Pekerja' : 'Jalur Freelance'}):</strong>
            <div style="margin-top:6px;font-size:13.5px;display:flex;flex-wrap:wrap;gap:12px;">
              <span>📅 Hari ${s.day}</span>
              <span>💴 ¥${s.yen.toLocaleString('id-ID')}</span>
              <span>💌 Kirim: ¥${s.totalRemittedYen.toLocaleString('id-ID')}</span>
              <span>📖 ${s.learnedVocab.length}/${JP_VOCAB_LIST.length} Kosakata</span>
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
      case 'start-new': {
        cozyAudio.playTap();
        const fresh = createInitialState();
        fresh.screen = 'intro';
        fresh.soundEnabled = s.soundEnabled;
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
          this.showToast(`Selamat pagi! Memasuki Hari ${s.day}${s.weather === 'hujan' ? ' (🌧️ Hujan)' : ''}.`);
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
        if (!prod || s.yen < prod.price) return;
        const prompt = CASHIER_PROMPTS[Math.floor(Math.random() * CASHIER_PROMPTS.length)];
        this.openModal({
          type: 'konbini_cashier',
          product: prod,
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
        s.yen = Math.max(0, s.yen - prod.price + (opt.yenDelta ?? 0));
        const qtyAdd = prod.id === 'yasai' ? 2 : 1;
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
        applyStatDelta(s, {
          mental: opt.mentalDelta ?? 0,
          bahasaXp: opt.xpDelta ?? 10,
        });
        if (opt.isCorrect) cozyAudio.playSuccess();
        else cozyAudio.playAwkward();

        this.activeModal.result = opt.outcomeText;
        saveGame(s);
        this.render();
        break;
      }
      case 'finish-konbini': {
        cozyAudio.playTap();
        const wrap = advanceTimeBlock(s);
        this.closeModal();
        this.callbacks.onBubble('Belanjaan aman di tas 🍙');
        if (wrap.wrappedDay) this.checkAndTriggerMorningEvent();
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
          // Shuffle 4 parcels for interactive sorting shift
          const parcels = [...PARCEL_POOL].sort(() => Math.random() - 0.5);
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
          // Finalize shift payout
          const ratio = this.activeModal.correctCount / this.activeModal.parcels.length;
          const yen = Math.round(3000 + ratio * 2200);
          const xp = Math.round(12 + ratio * 12);
          const bond = ratio >= 0.75 ? 12 : 4;
          const summary =
            ratio === 1
              ? 'Sempurna! Semua 4 paket tersortir tanpa cacat. Senpai Sato tersenyum bangga: "Otsukaresama desu!"'
              : ratio >= 0.5
                ? 'Cukup baik untuk pekerja baru! Senpai Sato mencatat beberapa label Kanji penting untukmu besok.'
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
          this.activeModal.finished = { yen, xp, bond, summary };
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
        const total = b.specs.length;
        const ratio = matched / total;
        const yen = Math.round(b.rewardYen * (0.45 + ratio * 0.55));
        const xp = Math.round(12 + ratio * (b.rewardXp - 10));
        const bond = matched === total ? 14 : matched >= 2 ? 7 : 2;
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
        if (matched >= 2) cozyAudio.playSuccess();
        else cozyAudio.playAwkward();

        this.activeModal.result = { matched, total, yen, xp, bond, feedback };
        saveGame(s);
        this.render();
        break;
      }
      case 'finish-work': {
        cozyAudio.playTap();
        const wrap = advanceTimeBlock(s);
        this.closeModal();
        this.callbacks.onBubble('Otsukaresama desu! 💴');
        if (wrap.wrappedDay) this.checkAndTriggerMorningEvent();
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
          event: CLINIC_EVENT,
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
          if (wrap.wrappedDay) this.checkAndTriggerMorningEvent();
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
      case 'reset-game': {
        cozyAudio.playTap();
        clearSave();
        const fresh = createInitialState();
        fresh.screen = 'title';
        fresh.soundEnabled = s.soundEnabled;
        this.activeModal = null;
        this.callbacks.onStateReplaced(fresh);
        break;
      }
    }
  }
}
