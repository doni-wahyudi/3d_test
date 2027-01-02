import type {
  CashierPrompt,
  FreelanceBrief,
  GameState,
  KonbiniProduct,
  ParcelItem,
  StoryEvent,
  VocabEntry,
} from '../types/game';
import { JP_VOCAB, JP_VOCAB_LIST } from '../packs/jp/vocab';
import {
  formatSentenceWithVocab,
  getActiveScriptStage,
  getScriptLabel,
  getVocabExposure,
  getVocabScript,
  isChoiceLanguageUnlocked,
  isVocabMastered,
  isVocabUnderstood,
  MASTERY_EXPOSURE_THRESHOLD,
  renderInteractionVocabStripHTML,
  type InteractionVocabSpot,
} from '../engine/languageSystem';
import type { ScriptLessonDef } from '../packs/jp/scriptCurriculum';
import {
  COLOR_TARGETS,
  computeColorSimilarity,
  computeMixedColor,
  PAINT_BOTTLES,
  RAMEN_INGREDIENTS,
  RAMEN_ORDER_POOL,
  type PaintBottle,
  type RamenCustomerOrder,
  type RamenIngredient,
} from '../packs/jp/cozyLife';

export interface StampInfo {
  completed: boolean;
  count: number;
}

export interface KonbiniCashierModalState {
  type: 'konbini_cashier';
  product: KonbiniProduct;
  paidPrice: number;
  discounted: boolean;
  prompt: CashierPrompt;
  translated: boolean;
  timeLeft: number; // seconds
  timedOut: boolean;
  result?: string;
}

export interface ParcelSortModalState {
  type: 'parcel_sort';
  parcels: ParcelItem[];
  index: number;
  correctCount: number;
  combo: number;
  maxCombo: number;
  translatedCurrent: boolean;
  lastFeedback: string | null;
  lastWasCorrect?: boolean;
  finished?: {
    yen: number;
    comboBonusYen: number;
    bonusNote: string;
    xp: number;
    bond: number;
    summary: string;
    promotedLabel?: string;
    stampInfo?: StampInfo;
  };
}

export interface FreelanceBuilderModalState {
  type: 'freelance_builder';
  brief: FreelanceBrief;
  selections: Record<string, string>;
  translated: boolean;
  result?: {
    matched: number;
    total: number;
    yen: number;
    bonusNote: string;
    xp: number;
    bond: number;
    feedback: string;
    promotedLabel?: string;
    stampInfo?: StampInfo;
  };
}

export interface RamenRushModalState {
  type: 'ramen_rush';
  timeLeft: number; // 45s shift, paused on 1st customer!
  currentOrder: RamenCustomerOrder;
  bowl: RamenIngredient['id'][];
  servedCount: number;
  tipYen: number;
  feedback: string | null;
  finished?: {
    baseYen: number;
    bowlYen: number;
    tipYen: number;
    totalYen: number;
    xp: number;
    mental: number;
    stampInfo?: StampInfo;
    summary: string;
  };
}

export interface ColorMixModalState {
  type: 'color_mix';
  targetIndex: number;
  drops: PaintBottle['id'][];
  matchedCount: number;
  feedback: string | null;
  finished?: {
    baseYen: number;
    matchYen: number;
    totalYen: number;
    xp: number;
    mental: number;
    summary: string;
  };
}

export interface FlashcardQuestion {
  vocab: VocabEntry;
  choices: { id: string; meaning: string }[];
}

export interface FlashcardQuizModalState {
  type: 'flashcard_quiz';
  questions: FlashcardQuestion[];
  index: number;
  correctCount: number;
  lastFeedback: string | null;
  learnedIds: string[];
  finished?: {
    xp: number;
    mental: number;
    summary: string;
  };
}

export interface FlashcardReviewModalState {
  type: 'flashcard_review';
  deckTitle: string;
  vocabIds: string[];
  index: number;
  flipped: boolean;
  rememberedCount: number;
  needMoreCount: number;
  masteredNowIds: string[];
  lastFeedback: string | null;
  finished?: boolean;
}

export interface ScriptLessonModalState {
  type: 'script_lesson';
  lesson: ScriptLessonDef;
  phase: 'study' | 'quiz' | 'done';
  quizIndex: number;
  correctCount: number;
  lastFeedback: string | null;
  result?: {
    xp: number;
    stageCompletedLabel: string | null;
    unlockedVocabIds: string[];
  };
}

export interface StoryEventModalState {
  type: 'story_event';
  event: StoryEvent;
  translated: boolean;
  advanceSlotOnClose: boolean;
  vocabSpots?: InteractionVocabSpot[];
  outcome?: {
    title: string;
    text: string;
    learnedIds: string[];
    jpResponseText?: string;
  };
}

export function buildFlashcardQuiz(state: GameState): FlashcardQuestion[] {
  const activeStage = getActiveScriptStage(state);
  const stagePool = JP_VOCAB_LIST.filter((v) => getVocabScript(v) === activeStage && !isVocabMastered(state, v.id));
  const unmastered = JP_VOCAB_LIST.filter((v) => !isVocabMastered(state, v.id));
  const mastered = JP_VOCAB_LIST.filter((v) => isVocabMastered(state, v.id));

  const picked: VocabEntry[] = [];
  const pushFrom = (pool: VocabEntry[], targetLen: number) => {
    for (const v of [...pool].sort(() => Math.random() - 0.5)) {
      if (picked.length < targetLen && !picked.some((p) => p.id === v.id)) {
        picked.push(v);
      }
    }
  };

  pushFrom(stagePool, 2);
  pushFrom(unmastered, 3);
  pushFrom(mastered, 3);
  pushFrom(JP_VOCAB_LIST, 3);

  return picked.map((vocab) => {
    const distractors = JP_VOCAB_LIST.filter((v) => v.id !== vocab.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 2);
    const choices = [vocab, ...distractors]
      .sort(() => Math.random() - 0.5)
      .map((item) => ({ id: item.id, meaning: item.meaning }));
    return { vocab, choices };
  });
}

export function renderKonbiniCashierHTML(state: GameState, m: KonbiniCashierModalState): string {
  const v = JP_VOCAB[m.prompt.vocabId];
  const known = isVocabUnderstood(state, m.prompt.vocabId, m.translated);
  const pct = Math.max(0, Math.min(100, Math.round((m.timeLeft / 15) * 100)));
  const urgent = m.timeLeft <= 5 && !m.result;

  return `
    <div class="modal-backdrop">
      <div class="parchment-modal" style="max-width:570px;">
        <div class="modal-header">
          <div>
            <h2>🧾 Meja Kasir Konbini</h2>
            <p class="modal-subtitle">
              Membeli: ${m.product.icon} ${JP_VOCAB[m.product.vocabId].jp}
              (<strong>¥${m.paidPrice}</strong>${m.discounted ? ` · <span style="color:var(--coral);">🏷️ Diskon Malam 割引 -30%!</span>` : ''})
            </p>
          </div>
          ${
            !m.result
              ? `<span class="queue-badge ${urgent ? 'urgent' : ''}">⏱️ Antrean: ${m.timedOut ? 'Menunggu...' : `${Math.ceil(m.timeLeft)}d`}</span>`
              : ''
          }
        </div>

        ${
          !m.result
            ? `<div class="progress-bar-wrap" style="height:9px;margin-bottom:10px;">
                <div class="progress-bar-fill ${urgent ? 'bar-urgent' : ''}" style="width:${pct}%"></div>
              </div>`
            : ''
        }

        <div class="jp-dialogue-box">
          <div class="jp-speaker">Kasir Konbini</div>
          <div class="jp-sentence">
            「${formatSentenceWithVocab(state, m.prompt.jpText, [m.prompt.vocabId], m.translated)}」
          </div>
          <div class="jp-context-clue">
            ${
              known
                ? `Arti: "${v.meaning}" (${v.romaji})`
                : m.timedOut
                  ? `Antrean di belakang sedikit berdehem... Kasir mengulang pelan. Petunjuk: ${m.prompt.contextClue}`
                  : `Petunjuk situasi: ${m.prompt.contextClue}`
            }
          </div>
        </div>

        ${
          m.result
            ? `
              <div class="jp-dialogue-box" style="background:#eef8ec;border-color:var(--sage);">
                <strong>Hasil Interaksi:</strong>
                <p style="margin:6px 0 0;font-size:14px;line-height:1.5;">${m.result}</p>
                <p style="margin:8px 0 0;font-size:12.5px;color:var(--sage);font-weight:800;">
                  📖 Kosakata 「${v.jp}」 (${v.romaji} = ${v.meaning}) kini tercatat di Buku Kosakata!
                </p>
              </div>
              <div class="modal-footer">
                <span></span>
                <button class="btn btn-primary" data-action="finish-konbini">Selesai Belanja →</button>
              </div>
            `
            : `
              ${
                isVocabUnderstood(state, m.prompt.vocabId, false)
                  ? `<button class="btn option-btn btn-sage" style="margin-bottom:8px;width:100%;" data-action="quick-cashier-mastered">
                      ⚡ Jawab Lancar Otomatis ("${m.prompt.options.find((o) => o.isCorrect)?.jpReply ?? 'はい、お願いします'}") — Sudah Hafal!
                    </button>`
                  : ''
              }
              <div class="option-list">
                ${m.prompt.options
                  .map(
                    (opt) => `
                    <button class="btn option-btn" data-action="answer-cashier" data-opt="${opt.id}">
                      💬 ${opt.label} <span style="opacity:0.7;font-size:12px;">(${opt.jpReply})</span>
                    </button>
                  `
                  )
                  .join('')}
              </div>
              <div class="modal-footer">
                <button class="btn btn-sm btn-sage" data-action="translate-cashier" ${known ? 'disabled' : ''}>
                  📱 ${known ? 'Kalimat sudah kamu pahami!' : 'Cek Cepat di Translate HP (-3 Mental)'}
                </button>
              </div>
            `
        }
      </div>
    </div>
  `;
}

function renderStampStripHTML(stampInfo?: StampInfo): string {
  if (!stampInfo) return '';
  const filled = stampInfo.completed ? 3 : stampInfo.count;
  const dots = [0, 1, 2].map((i) => (i < filled ? '💮' : '⚪')).join(' ');
  return `
    <div class="stamp-strip">
      <div>
        <div>🎟️ Kartu Stempel (スタンプカード)</div>
        <div style="font-size:11px;color:var(--ink-soft);">
          ${
            stampInfo.completed
              ? '🎉 Penuh 3/3! Bonus +¥1.500 & 1× Onigiri Salmon gratis!'
              : `Progres ${stampInfo.count}/3 — Penuh dapat +¥1.500 & Onigiri gratis`
          }
        </div>
      </div>
      <div class="stamp-dots">${dots}</div>
    </div>
  `;
}

export function renderParcelSortHTML(state: GameState, m: ParcelSortModalState): string {
  const total = m.parcels.length;

  if (m.finished) {
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:560px;">
          <div class="modal-header">
            <div>
              <h2>📦 Shift Gudang Logistik Selesai!</h2>
              <p class="modal-subtitle">
                Akurasi: <strong>${m.correctCount} / ${total} paket</strong> · Combo Tertinggi: <strong>🔥 ×${m.maxCombo}</strong>
              </p>
            </div>
          </div>

          ${
            m.finished.promotedLabel
              ? `<div class="rank-banner">🏅 NAIK JENJANG KARIER! Kini kamu: <strong>${m.finished.promotedLabel}</strong></div>`
              : ''
          }

          <div class="receipt-card">
            <div class="receipt-head">
              <strong>レシート · SLIP SHIFT GUDANG SATO</strong>
              <small>物流倉庫 給与明細 · Hari ${state.day}</small>
            </div>
            <div class="receipt-row"><span>Paket Disortir Tepat</span><span>${m.correctCount} / ${total}</span></div>
            ${
              m.finished.comboBonusYen > 0
                ? `<div class="receipt-row" style="color:var(--coral);font-weight:800;"><span>🔥 Bonus Combo (×${m.maxCombo})</span><span>+¥${m.finished.comboBonusYen.toLocaleString('id-ID')}</span></div>`
                : ''
            }
            <div class="receipt-row"><span>XP Bahasa & Keakraban</span><span>+${m.finished.xp} XP · +${m.finished.bond} Senpai</span></div>
            ${
              m.finished.bonusNote
                ? `<div class="receipt-row" style="color:var(--teal);"><span>Bonus Karier & Streak</span><span>${m.finished.bonusNote}</span></div>`
                : ''
            }
            <div class="receipt-total"><span>TOTAL DITERIMA</span><span>+¥${m.finished.yen.toLocaleString('id-ID')}</span></div>
            ${renderStampStripHTML(m.finished.stampInfo)}
          </div>

          <div class="jp-dialogue-box" style="background:#eef8ec;border-color:var(--sage);">
            <div class="jp-speaker">Senpai Sato</div>
            <p style="margin:0;font-size:14px;line-height:1.5;">${m.finished.summary}</p>
          </div>

          <div class="modal-footer">
            <span></span>
            <button class="btn btn-primary" data-action="finish-work">Selesai Shift →</button>
          </div>
        </div>
      </div>
    `;
  }

  const parcel = m.parcels[m.index];
  const upcoming = m.parcels.slice(m.index + 1, m.index + 3);
  const v = JP_VOCAB[parcel.vocabId];
  const known = isVocabUnderstood(state, parcel.vocabId, m.translatedCurrent);

  return `
    <div class="modal-backdrop">
      <div class="parchment-modal" style="max-width:620px;">
        <div class="modal-header">
          <div>
            <h2>📦 Ban Berjalan Gudang Sato</h2>
            <p class="modal-subtitle">Paket <strong>${m.index + 1} / ${total}</strong> · Tepat: ${m.correctCount}</p>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            ${
              m.combo >= 2
                ? `<span class="combo-pill">🔥 COMBO ×${m.combo}!</span>`
                : `<span class="queue-badge">Senpai Sato</span>`
            }
          </div>
        </div>

        <div class="progress-bar-wrap" style="height:8px;margin-bottom:8px;">
          <div class="progress-bar-fill" style="width:${Math.round((m.index / total) * 100)}%"></div>
        </div>

        <div class="conveyor-stage">
          <div class="conveyor-active-box">
            <div class="parcel-icon" style="width:62px;height:62px;font-size:34px;">${parcel.visualIcon}</div>
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                <span class="jp-speaker">Stiker Kardus Aktif</span>
                <button class="btn-speak" data-action="speak-jp" data-speak="${parcel.labelJp}" title="Dengar pelafalan stiker">🔊</button>
              </div>
              <div class="jp-sentence" style="margin:2px 0;">
                ${
                  known
                    ? `<mark class="jp-inline-known">${parcel.labelJp} <small>(${v.romaji}: ${v.meaning})</small></mark>`
                    : `<mark class="jp-inline-unknown">${parcel.labelJp}</mark>`
                }
              </div>
              <div class="jp-context-clue" style="margin:0;">${parcel.visualHint}</div>
            </div>
          </div>

          <div class="conveyor-belt-track">
            <span class="conveyor-belt-label">▶ BAN BERJALAN</span>
            <div class="conveyor-upcoming">
              ${
                upcoming.length === 0
                  ? `<span style="font-size:11.5px;opacity:0.75;">🎉 Paket terakhir di shift ini!</span>`
                  : upcoming
                      .map(
                        (up) => `
                        <span class="conveyor-next-chip" title="Paket berikutnya">
                          ${up.visualIcon} <strong>${up.labelJp}</strong>
                        </span>
                      `
                      )
                      .join('')
              }
            </div>
          </div>
        </div>

        ${
          m.lastFeedback
            ? `<div class="sort-feedback-pill ${m.lastWasCorrect ? 'ok' : 'oops'}">${m.lastFeedback}</div>`
            : ''
        }

        <div style="font-size:12.5px;font-weight:900;margin:8px 0 6px;color:var(--ink-soft);">
          Ketuk peti tujuan yang sesuai (urutkan cepat untuk bonus 🔥 Combo!):
        </div>
        <div class="sort-bin-grid">
          <button class="sort-bin bin-fragile" data-action="sort-parcel" data-zone="fragile">
            <span class="sort-bin-icon">🏺</span>
            <strong class="sort-bin-title">Rak Pecah Belah</strong>
            <span class="sort-bin-sub">Hati-hati / Jangan Dibalik</span>
          </button>
          <button class="sort-bin bin-cold" data-action="sort-parcel" data-zone="cold">
            <span class="sort-bin-icon">🧊</span>
            <strong class="sort-bin-title">Ruang Pendingin</strong>
            <span class="sort-bin-sub">Chiller / Bahan Dingin</span>
          </button>
          <button class="sort-bin bin-express" data-action="sort-parcel" data-zone="express">
            <span class="sort-bin-icon">⚡</span>
            <strong class="sort-bin-title">Jalur Kilat</strong>
            <span class="sort-bin-sub">Mendesak / Terjadwal</span>
          </button>
        </div>

        <div class="modal-footer">
          <button class="btn btn-sm btn-sage" data-action="translate-parcel" ${known ? 'disabled' : ''}>
            📱 ${known ? 'Label sudah dipahami!' : 'Cek Stiker di Kamus HP (-2 Mental)'}
          </button>
          <span style="font-size:12px;color:var(--ink-soft);">🔥 Combo beruntun = +¥150/paket!</span>
        </div>
      </div>
    </div>
  `;
}

function renderLivePosterPreviewHTML(b: FreelanceBrief, selections: Record<string, string>, compact = false): string {
  const s1 = selections.style;
  const s2 = selections.color;
  const s3 = selections.deadline;
  const pickedCount = [s1, s2, s3].filter(Boolean).length;

  // Dynamic theme based on brief & choices
  let bg = 'linear-gradient(155deg, #fffdf6 0%, #f5e6cc 100%)';
  let ink = '#4a2e20';
  let accent = '#c95c3c';
  let badge = '🎨 DRAF';
  let icon = '☕';
  let jpTitle = '春のメニュー';
  let subline = 'Pilih spesifikasi untuk merakit karya...';
  let extraDeco = '';

  if (b.id === 'brief_kissa_poster') {
    icon = '☕';
    jpTitle = 'さくら喫茶';
    if (s2 === 'warm_bright') {
      bg = 'linear-gradient(155deg, #fff7df 0%, #ffd8b5 100%)';
      accent = '#d8663d';
    } else if (s2 === 'dark_neon') {
      bg = 'linear-gradient(155deg, #1b172a 0%, #3a1954 100%)';
      ink = '#f7f2ff';
      accent = '#ff4fd8';
    }
    if (s1 === 'minimal') {
      badge = '✨ シンプル';
      subline = 'Kopi Pagi & Roti Hangat';
    } else if (s1 === 'crowded') {
      badge = '💥 SALE!!';
      subline = '🔥 PROMO!! MURAH!! WOW!!';
      extraDeco = '<div class="poster-crowded-stickers">🎉⭐🔥💥🎊</div>';
    }
    if (s3 === 'tomorrow') extraDeco += '<div class="poster-tag-bottom">📅 明日オープン!</div>';
    else if (s3 === 'next_week') extraDeco += '<div class="poster-tag-bottom">⏳ 来週予定</div>';
  } else if (b.id === 'brief_bakery_web') {
    icon = '🍡';
    jpTitle = '和菓子処';
    if (s1 === 'japanese_trad') {
      bg = 'linear-gradient(155deg, #fff4ef 0%, #f6d4d8 100%)';
      accent = '#b83c54';
      badge = '🌸 和風';
      subline = 'Wagashi Musim Semi';
    } else if (s1 === 'cyberpunk') {
      bg = 'linear-gradient(155deg, #0d1629 0%, #1c3d5a 100%)';
      ink = '#7ef9ff';
      accent = '#ff3b8d';
      badge = '⚡ CYBER';
      subline = 'NEON WAGASHI 2099';
    }
    if (s2 === 'revise_logo') extraDeco += '<div class="poster-logo-stamp" style="border-color:#2f8b57;color:#2f8b57;">✓ LOGO BARU</div>';
    else if (s2 === 'keep_old') extraDeco += '<div class="poster-logo-stamp" style="opacity:0.55;">LOGO LAMA</div>';
    if (s3 === 'polite_jp') extraDeco += '<div class="poster-tag-bottom">🙇 ありがとうございます</div>';
    else if (s3 === 'blank') extraDeco += '<div class="poster-tag-bottom" style="opacity:0.5;">(Tanpa catatan)</div>';
  } else {
    icon = '📚';
    jpTitle = '青山書店';
    if (s1 === 'featured_books') {
      bg = 'linear-gradient(155deg, #f4f9f0 0%, #d8ecd8 100%)';
      accent = '#2f6f57';
      badge = '📖 おすすめ';
      subline = 'Pilihan Buku Bulan Ini';
    } else if (s1 === 'empty_shelf') {
      bg = 'linear-gradient(155deg, #e8e2d8 0%, #cfc6b8 100%)';
      badge = '📦 KOSONG';
      subline = '(Rak tanpa judul)';
    }
    if (s2 === 'discount_coupon') extraDeco += '<div class="poster-coupon">🏷️ 割引 -20%</div>';
    else if (s2 === 'no_price') extraDeco += '<div class="poster-logo-stamp" style="opacity:0.55;">Tanpa Harga</div>';
    if (s3 === 'neat_polite') extraDeco += '<div class="poster-tag-bottom">✨ 丁寧な装丁</div>';
    else if (s3 === 'messy_rush') extraDeco += '<div class="poster-tag-bottom" style="transform:rotate(-4deg);">⚠ Buru-buru</div>';
  }

  return `
    <div class="poster-canvas-frame ${compact ? 'compact' : ''}">
      <div class="poster-live-card" style="background:${bg};color:${ink};border-color:${accent};">
        <div class="poster-top-badge" style="background:${accent};">${badge}</div>
        <div class="poster-art-icon">${icon}</div>
        <div class="poster-jp-title">${jpTitle}</div>
        <div class="poster-subline">${subline}</div>
        ${extraDeco}
      </div>
      ${
        compact
          ? `<div style="font-size:11px;font-weight:800;color:var(--sage);text-align:center;margin-top:4px;">🎨 Karya Portofolio</div>`
          : `<div class="poster-progress-note">${pickedCount === 3 ? '✨ 3/3 Elemen Siap Kirim!' : `Pratinjau Live (${pickedCount}/3)`}</div>`
      }
    </div>
  `;
}

export function renderFreelanceBuilderHTML(state: GameState, m: FreelanceBuilderModalState): string {
  const b = m.brief;
  const allKnown = b.vocabIds.every((id) => isVocabUnderstood(state, id, m.translated));
  const allSelected = b.specs.every((sp) => Boolean(m.selections[sp.key]));

  return `
    <div class="modal-backdrop">
      <div class="parchment-modal" style="max-width:660px;">
        <div class="modal-header">
          <div>
            <h2>🎨 Studio Desain: ${b.title}</h2>
            <p class="modal-subtitle">Klien: ${b.clientName} · Bayaran dasar: ¥${b.rewardYen.toLocaleString('id-ID')}</p>
          </div>
        </div>

        ${
          m.result
            ? `
              ${
                m.result.promotedLabel
                  ? `<div class="rank-banner">🏅 NAIK JENJANG KARIER! Kini kamu: <strong>${m.result.promotedLabel}</strong></div>`
                  : ''
              }
              <div class="studio-result-row">
                ${renderLivePosterPreviewHTML(b, m.selections, true)}
                <div class="receipt-card" style="flex:1;margin:0;">
                  <div class="receipt-head">
                    <strong>レシート · INVOICE FREELANCE</strong>
                    <small>${b.clientName} · Hari ${state.day}</small>
                  </div>
                  <div class="receipt-row"><span>Spesifikasi Cocok</span><span>${m.result.matched} / ${m.result.total}</span></div>
                  <div class="receipt-row"><span>XP Bahasa & Relasi</span><span>+${m.result.xp} XP · +${m.result.bond} Klien</span></div>
                  ${
                    m.result.bonusNote
                      ? `<div class="receipt-row" style="color:var(--teal);"><span>Bonus Karier</span><span>${m.result.bonusNote}</span></div>`
                      : ''
                  }
                  <div class="receipt-total"><span>TOTAL DIBAYAR</span><span>+¥${m.result.yen.toLocaleString('id-ID')}</span></div>
                  ${renderStampStripHTML(m.result.stampInfo)}
                </div>
              </div>
              <div class="jp-dialogue-box" style="margin-top:10px;background:${m.result.matched === m.result.total ? '#eef8ec' : '#fff3e8'};border-color:${m.result.matched === m.result.total ? 'var(--sage)' : 'var(--coral)'};">
                <p style="margin:0;font-size:13.5px;line-height:1.5;">${m.result.feedback}</p>
              </div>
              <div class="modal-footer">
                <span></span>
                <button class="btn btn-primary" data-action="finish-work">Simpan ke Portofolio →</button>
              </div>
            `
            : `
              <div class="jp-dialogue-box" style="padding:10px 12px;margin-bottom:10px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <div class="jp-speaker">Brief Klien</div>
                  <button class="btn-speak" data-action="speak-jp" data-speak="${b.jpBrief.replace(/"/g, '')}" title="Dengar brief klien">🔊</button>
                </div>
                <div class="jp-sentence" style="font-size:15.5px;margin:2px 0;">
                  「${formatSentenceWithVocab(state, b.jpBrief, b.vocabIds, m.translated)}」
                </div>
                <div class="jp-context-clue" style="margin:0;">${b.contextHint}</div>
              </div>

              <div class="studio-split">
                <div class="spec-builder" style="flex:1;min-width:0;">
                  ${b.specs
                    .map(
                      (sp) => `
                      <div class="spec-row">
                        <div class="spec-label">${sp.label}</div>
                        <div class="spec-choices">
                          ${sp.choices
                            .map((ch) => {
                              const active = m.selections[sp.key] === ch.id;
                              return `
                                <button class="btn btn-sm ${active ? 'btn-sage' : ''}" data-action="select-spec" data-spec="${sp.key}" data-choice="${ch.id}">
                                  ${active ? '✓ ' : ''}${ch.label}
                                </button>
                              `;
                            })
                            .join('')}
                        </div>
                      </div>
                    `
                    )
                    .join('')}
                </div>

                ${renderLivePosterPreviewHTML(b, m.selections, false)}
              </div>

              <div class="modal-footer">
                <button class="btn btn-sm btn-sage" data-action="translate-brief" ${allKnown ? 'disabled' : ''}>
                  📱 ${allKnown ? 'Kata kunci sudah terbaca!' : 'Terjemahkan Brief (-4 Mental)'}
                </button>
                <button class="btn btn-primary" data-action="submit-brief" ${allSelected ? '' : 'disabled'}>
                  ${allSelected ? '🚀 Kirim Karya ke Klien' : 'Pilih 3 elemen di kanvas dulu'}
                </button>
              </div>
            `
        }
      </div>
    </div>
  `;
}

export function renderFlashcardQuizHTML(m: FlashcardQuizModalState): string {
  const total = m.questions.length;

  if (m.finished) {
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:560px;">
          <div class="modal-header">
            <div>
              <h2>🃏 Latihan Flashcard Selesai!</h2>
              <p class="modal-subtitle">Skor kamu: <strong>${m.correctCount} / ${total} benar</strong></p>
            </div>
          </div>

          <div class="jp-dialogue-box" style="background:#eef8ec;border-color:var(--sage);">
            <p style="margin:0;font-size:14.5px;line-height:1.55;">${m.finished.summary}</p>
            <p style="margin:10px 0 0;font-size:13px;font-weight:800;color:var(--sage);">
              +${m.finished.xp} XP Bahasa${m.finished.mental > 0 ? ` · +${m.finished.mental} Mental` : ''}
            </p>
            ${
              m.learnedIds.length > 0
                ? `<p style="margin:6px 0 0;font-size:12.5px;color:var(--teal);font-weight:700;">
                    📖 Kosakata tercatat: ${m.learnedIds
                      .map((id) => (JP_VOCAB[id] ? `${JP_VOCAB[id].jp} (${JP_VOCAB[id].romaji})` : ''))
                      .filter(Boolean)
                      .join(' · ')}
                  </p>`
                : ''
            }
          </div>

          <div class="modal-footer">
            <span></span>
            <button class="btn btn-primary" data-action="finish-flashcard">Simpan Catatan →</button>
          </div>
        </div>
      </div>
    `;
  }

  const q = m.questions[m.index];
  return `
    <div class="modal-backdrop">
      <div class="parchment-modal" style="max-width:580px;">
        <div class="modal-header">
          <div>
            <h2>🃏 Latihan Flashcard Jepang (日本語練習)</h2>
            <p class="modal-subtitle">Kartu <strong>${m.index + 1} / ${total}</strong> · Benar: ${m.correctCount} · Kategori: ${q.vocab.category}</p>
          </div>
          <button class="btn btn-sm" data-action="close-modal">✕</button>
        </div>

        <div class="progress-bar-wrap" style="height:9px;">
          <div class="progress-bar-fill" style="width:${Math.round((m.index / total) * 100)}%"></div>
        </div>

        ${
          m.lastFeedback
            ? `<div style="font-size:12.5px;font-weight:800;color:var(--teal);margin:6px 0;">${m.lastFeedback}</div>`
            : ''
        }

        <div class="flashcard-box">
          <div style="display:flex;justify-content:center;align-items:center;gap:8px;">
            <div class="flashcard-jp">${q.vocab.jp}</div>
            <button class="btn-speak" data-action="speak-jp" data-speak="${q.vocab.jp.replace(/"/g, '')}" title="Dengar pelafalan Jepang (ja-JP)">🔊</button>
          </div>
          <div class="flashcard-romaji">${q.vocab.romaji}</div>
          <div class="flashcard-hint">💡 Petunjuk: ${q.vocab.hint}</div>
        </div>

        <div style="font-size:13px;font-weight:800;margin:10px 0 6px;">Apa arti kosakata Jepang di atas?</div>
        <div class="option-list">
          ${q.choices
            .map(
              (c) => `
              <button class="btn option-btn" data-action="answer-flashcard" data-choice-id="${c.id}">
                📖 ${c.meaning}
              </button>
            `
            )
            .join('')}
        </div>
      </div>
    </div>
  `;
}

export function renderStoryEventHTML(state: GameState, m: StoryEventModalState): string {
  const ev = m.event;
  const vocabIds = ev.vocabIds ?? [];
  const allKnown = vocabIds.length === 0 || vocabIds.every((id) => isVocabUnderstood(state, id, m.translated));
  const sp = state.scriptProgress;
  const langTag = sp?.katakanaDone
    ? ' · 🌟 Katakana/Kanji'
    : sp?.hiraganaDone
      ? ' · ✨ Hiragana Lulus'
      : '';

  const compactVocabBar =
    !m.outcome && m.vocabSpots && m.vocabSpots.length > 0
      ? `
        <div class="story-vocab-mini">
          <span class="story-vocab-mini-label">📖 Kata:</span>
          ${m.vocabSpots
            .map(
              (spot) => `
              <span class="story-vocab-chip">
                <strong>${spot.entry.jp}</strong>${spot.showMeaningInParens ? ` <small>(${spot.entry.meaning})</small>` : ' <small>✓</small>'}
                <button class="btn-speak" style="width:20px;height:20px;font-size:11px;" data-action="speak-jp" data-speak="${spot.entry.jp.replace(/"/g, '')}" title="Dengar pelafalan">🔊</button>
              </span>
            `
            )
            .join('')}
        </div>
      `
      : '';

  return `
    <div class="modal-backdrop">
      <div class="parchment-modal" style="max-width:590px;">
        <div class="modal-header" style="margin-bottom:8px;">
          <div>
            <h2>${ev.icon} ${ev.title}</h2>
            <p class="modal-subtitle">${ev.speaker}${langTag}</p>
          </div>
          ${!m.outcome && ev.location !== 'morning' ? `<button class="btn btn-sm" data-action="close-modal">✕</button>` : ''}
        </div>

        ${
          m.outcome
            ? `
              <div class="jp-dialogue-box" style="background:#eef8ec;border-color:var(--sage);margin-bottom:10px;">
                <strong style="font-size:15px;">${m.outcome.title}</strong>
                ${
                  m.outcome.jpResponseText
                    ? `<div class="raka-jp-reply">
                        <span>🗣️ <strong>Raka:</strong> ${m.outcome.jpResponseText}</span>
                        <button class="btn-speak" data-action="speak-jp" data-speak="${m.outcome.jpResponseText.split('(')[0].replace(/"/g, '')}" title="Dengar ucapan Raka">🔊</button>
                      </div>`
                    : ''
                }
                <p style="margin:6px 0 0;font-size:14px;line-height:1.55;">${m.outcome.text}</p>
              </div>

              ${
                m.vocabSpots && m.vocabSpots.length > 0
                  ? renderInteractionVocabStripHTML(m.vocabSpots, '2 Kata Baru / Aktif di Percakapan Ini')
                  : m.outcome.learnedIds.length > 0
                    ? `<p style="margin:6px 0 10px;font-size:12.5px;color:var(--sage);font-weight:800;">
                        📖 Kosakata tercatat: ${m.outcome.learnedIds
                          .map((id) => {
                            const v = JP_VOCAB[id];
                            if (!v) return '';
                            return isVocabMastered(state, id) ? `${v.jp} ✓` : `${v.jp} (${v.meaning})`;
                          })
                          .filter(Boolean)
                          .join(' · ')}
                      </p>`
                    : ''
              }

              <div class="modal-footer">
                ${
                  m.vocabSpots && m.vocabSpots.length > 0
                    ? `<button class="btn btn-sm btn-sage" data-action="open-flashcard-review" data-vocab-ids="${m.vocabSpots.map((s) => s.entry.id).join(',')}">
                        🃏 Review Flashcard (${m.vocabSpots.length} Kata)
                      </button>`
                    : '<span></span>'
                }
                <button class="btn btn-primary" data-action="close-story-event">Lanjutkan →</button>
              </div>
            `
            : `
              <p style="font-size:14px;line-height:1.55;margin:0 0 8px;">${ev.narrative}</p>

              ${
                ev.jpQuote
                  ? `
                    <div class="jp-dialogue-box" style="padding:10px 12px;margin-bottom:8px;">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                        <div class="jp-speaker">${ev.speaker}</div>
                        <button class="btn btn-sm" style="padding:2px 8px;font-size:11.5px;" data-action="speak-jp" data-speak="${ev.jpQuote.replace(/"/g, '')}">
                          🔊 Dengar
                        </button>
                      </div>
                      <div class="jp-sentence" style="margin:3px 0;">
                        ${formatSentenceWithVocab(state, ev.jpQuote, vocabIds, m.translated)}
                      </div>
                      ${ev.contextClue ? `<div class="jp-context-clue" style="margin:0;">${ev.contextClue}</div>` : ''}
                    </div>
                  `
                  : ''
              }

              ${compactVocabBar}

              <div class="option-list">
                ${ev.choices
                  .map((ch) => {
                    const cantAfford = Boolean(ch.requiresYen && state.yen < ch.requiresYen);
                    const langCheck = isChoiceLanguageUnlocked(state, ch);
                    const isJpChoice = Boolean(ch.requiresScript || ch.requiresVocabId || ch.jpResponseText);
                    const locked = cantAfford || !langCheck.unlocked;
                    const suffix = !langCheck.unlocked
                      ? ` (🔒 ${langCheck.reason})`
                      : cantAfford
                        ? ` (Butuh ¥${ch.requiresYen?.toLocaleString('id-ID')})`
                        : isJpChoice
                          ? ' ✨'
                          : '';
                    return `
                      <button
                        class="btn option-btn ${isJpChoice && langCheck.unlocked ? 'btn-sage' : ''}"
                        data-action="choose-story-option"
                        data-choice="${ch.id}"
                        ${locked ? 'disabled' : ''}
                      >
                        ${isJpChoice ? '' : '👉 '}${ch.label}${suffix}
                      </button>
                    `;
                  })
                  .join('')}
              </div>
              ${
                vocabIds.length > 0 && !allKnown
                  ? `
                    <div class="modal-footer" style="margin-top:8px;">
                      <button class="btn btn-sm btn-sage" data-action="translate-story">
                        📱 Cek Arti di Kamus HP (-2 Mental)
                      </button>
                    </div>
                  `
                  : ''
              }
            `
        }
      </div>
    </div>
  `;
}

export function pickNextRamenOrder(prevCall?: string): RamenCustomerOrder {
  const candidates = RAMEN_ORDER_POOL.filter((o) => o.jpCall !== prevCall);
  const list = candidates.length > 0 ? candidates : RAMEN_ORDER_POOL;
  return list[Math.floor(Math.random() * list.length)];
}

export function buildRamenRushState(): RamenRushModalState {
  return {
    type: 'ramen_rush',
    timeLeft: 45,
    currentOrder: RAMEN_ORDER_POOL[0],
    bowl: [],
    servedCount: 0,
    tipYen: 0,
    feedback: 'Pelanggan pertama ini waktu masih dijeda supaya kamu bisa santai memilih kuah & topping!',
  };
}

export function renderRamenRushHTML(state: GameState, m: RamenRushModalState): string {
  if (m.finished) {
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:560px;">
          <div class="modal-header">
            <div>
              <h2>🍜 Baito Kedai Ramen Selesai!</h2>
              <p class="modal-subtitle">Mangkuk disajikan: <strong>${m.servedCount} porsi</strong> · Otsukaresama!</p>
            </div>
          </div>

          <div class="receipt-card">
            <div class="receipt-head">
              <strong>レシート · SLIP BAITO RAMEN SAKURA</strong>
              <small>ラーメンさくら · Hari ${state.day}</small>
            </div>
            <div class="receipt-row"><span>Upah Baito Dasar</span><span>¥${m.finished.baseYen.toLocaleString('id-ID')}</span></div>
            <div class="receipt-row"><span>Bonus Penyajian (${m.servedCount} mangkuk)</span><span>¥${m.finished.bowlYen.toLocaleString('id-ID')}</span></div>
            <div class="receipt-row"><span>Tip Senyum Pelanggan</span><span>¥${m.finished.tipYen.toLocaleString('id-ID')}</span></div>
            <div class="receipt-row" style="color:var(--teal);"><span>XP Bahasa & Suasana Hati</span><span>+${m.finished.xp} XP · +${m.finished.mental} Mental</span></div>
            <div class="receipt-total"><span>TOTAL DITERIMA</span><span>+¥${m.finished.totalYen.toLocaleString('id-ID')}</span></div>
            ${renderStampStripHTML(m.finished.stampInfo)}
          </div>

          <div class="jp-dialogue-box" style="background:#eef8ec;border-color:var(--sage);">
            <div class="jp-speaker">Koki Kedai Ramen</div>
            <p style="margin:0;font-size:14px;line-height:1.5;">${m.finished.summary}</p>
          </div>

          <div class="modal-footer">
            <span></span>
            <button class="btn btn-primary" data-action="finish-ramen-rush">Selesai & Simpan →</button>
          </div>
        </div>
      </div>
    `;
  }

  const pct = Math.max(0, Math.min(100, Math.round((m.timeLeft / 45) * 100)));
  const urgent = m.servedCount > 0 && m.timeLeft <= 10;
  const orderItems = m.currentOrder.items
    .map((id) => RAMEN_INGREDIENTS.find((ing) => ing.id === id))
    .filter((ing): ing is RamenIngredient => Boolean(ing));

  return `
    <div class="modal-backdrop">
      <div class="parchment-modal" style="max-width:600px;">
        <div class="modal-header">
          <div>
            <h2>🍜 Jam Ramai Kedai Ramen (ラーメン屋)</h2>
            <p class="modal-subtitle">Mangkuk tersaji: <strong>${m.servedCount}</strong> · Pilih bahan persis seperti pesanan pelanggan</p>
          </div>
          <span class="queue-badge ${urgent ? 'urgent' : ''}">
            ${m.servedCount === 0 ? '⏸️ Dipandu (45d)' : `⏱️ ${Math.ceil(m.timeLeft)} dtk`}
          </span>
        </div>

        <div class="progress-bar-wrap" style="height:9px;">
          <div class="progress-bar-fill ${urgent ? 'bar-urgent' : ''}" style="width:${pct}%"></div>
        </div>

        <div class="ramen-order-card">
          <div class="ramen-order-avatar">${m.currentOrder.avatar}</div>
          <div style="flex:1;min-width:0;">
            <div class="jp-speaker">${m.currentOrder.customerName}</div>
            <div style="font-size:16px;font-weight:900;color:var(--ink);">「${m.currentOrder.jpCall}」</div>
            <div class="ramen-chip-row">
              ${orderItems
                .map(
                  (ing) => `
                  <span class="ramen-chip">
                    <span>${ing.icon}</span>
                    <span>${ing.jp}</span>
                    <small style="color:var(--ink-soft);">(${ing.label})</small>
                  </span>
                `
                )
                .join('')}
            </div>
          </div>
        </div>

        <div class="ramen-bowl">
          <div style="font-size:11.5px;font-weight:900;color:var(--ink-soft);margin-bottom:5px;">
            🥣 Mangkuk Racikan Raka (${m.bowl.length} bahan):
          </div>
          ${
            m.bowl.length === 0
              ? `<div style="font-size:12.5px;color:var(--ink-soft);font-style:italic;">Ketuk bahan di bawah untuk mulai meracik...</div>`
              : `<div class="ramen-chip-row" style="margin-top:0;">
                  ${m.bowl
                    .map((id) => {
                      const ing = RAMEN_INGREDIENTS.find((x) => x.id === id);
                      return ing
                        ? `<span class="ramen-chip" style="background:#e2f5e6;border-color:var(--sage);">${ing.icon} ${ing.jp}</span>`
                        : '';
                    })
                    .join('')}
                </div>`
          }
        </div>

        ${
          m.feedback
            ? `<div style="font-size:12.5px;font-weight:800;color:var(--teal);margin:6px 0;">${m.feedback}</div>`
            : ''
        }

        <div class="ramen-grid">
          ${RAMEN_INGREDIENTS.map((ing) => {
            const selected = m.bowl.includes(ing.id);
            return `
              <button class="ramen-tile ${selected ? 'selected' : ''}" data-action="ramen-toggle" data-ing="${ing.id}">
                <span class="ramen-tile-icon">${ing.icon}</span>
                <span class="ramen-tile-jp">${ing.jp}</span>
                <span class="ramen-tile-sub">${ing.label}</span>
              </button>
            `;
          }).join('')}
        </div>

        <div class="modal-footer">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-sm" data-action="ramen-clear">🔄 Kosongkan</button>
            <button class="btn btn-sm" data-action="end-ramen-early">Selesai Shift</button>
          </div>
          <button class="btn btn-primary" data-action="ramen-serve" ${m.bowl.length === 0 ? 'disabled' : ''}>
            🍜 Sajikan ke Pelanggan!
          </button>
        </div>
      </div>
    </div>
  `;
}

export function buildColorMixState(): ColorMixModalState {
  return {
    type: 'color_mix',
    targetIndex: 0,
    drops: [],
    matchedCount: 0,
    feedback: 'Teteskan hingga 6 tetes tinta untuk mencocokkan warna khas Jepang!',
  };
}

export function renderColorMixHTML(state: GameState, m: ColorMixModalState): string {
  if (m.finished) {
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:560px;">
          <div class="modal-header">
            <div>
              <h2>🎨 Sesi Racik Warna Selesai!</h2>
              <p class="modal-subtitle">Warna cocok: <strong>${m.matchedCount} / ${COLOR_TARGETS.length}</strong> palet Jepang</p>
            </div>
          </div>

          <div class="receipt-card">
            <div class="receipt-head">
              <strong>レシート · SLIP STUDIO WARNA SAKURA</strong>
              <small>色作り練習 · Hari ${state.day}</small>
            </div>
            <div class="receipt-row"><span>Honor Latihan Dasar</span><span>¥${m.finished.baseYen.toLocaleString('id-ID')}</span></div>
            <div class="receipt-row"><span>Bonus Palet Cocok (${m.matchedCount} × ¥400)</span><span>¥${m.finished.matchYen.toLocaleString('id-ID')}</span></div>
            <div class="receipt-row" style="color:var(--teal);"><span>XP Bahasa & Suasana Hati</span><span>+${m.finished.xp} XP · +${m.finished.mental} Mental</span></div>
            <div class="receipt-total"><span>TOTAL DITERIMA</span><span>+¥${m.finished.totalYen.toLocaleString('id-ID')}</span></div>
          </div>

          <div class="jp-dialogue-box" style="background:#eef8ec;border-color:var(--sage);">
            <p style="margin:0;font-size:14px;line-height:1.5;">${m.finished.summary}</p>
          </div>

          <div class="modal-footer">
            <span></span>
            <button class="btn btn-primary" data-action="finish-color-mix">Simpan Karya →</button>
          </div>
        </div>
      </div>
    `;
  }

  const target = COLOR_TARGETS[m.targetIndex];
  const mixed = computeMixedColor(m.drops);
  const similarity = m.drops.length === 0 ? 0 : computeColorSimilarity(mixed.rgb, target.rgb);
  const isPass = similarity >= 82;

  return `
    <div class="modal-backdrop">
      <div class="parchment-modal" style="max-width:590px;">
        <div class="modal-header">
          <div>
            <h2>🎨 Racik Warna Tema Jepang (色作り)</h2>
            <p class="modal-subtitle">Target <strong>${m.targetIndex + 1} / ${COLOR_TARGETS.length}</strong> · Cocok sejauh ini: ${m.matchedCount}</p>
          </div>
          <span class="queue-badge" style="${isPass ? 'background:#dff5e5;border-color:var(--sage);color:var(--sage);' : ''}">
            ${m.drops.length === 0 ? 'Belum ditetes' : `Kecocokan ${similarity}%`}
          </span>
        </div>

        <div class="color-swatch-row">
          <div class="color-swatch-box">
            <div class="color-swatch-fill" style="background:${target.hex};"></div>
            <strong style="font-size:13.5px;">Target: ${target.name}</strong>
            <div style="font-size:11.5px;color:var(--ink-soft);">${target.jpName}</div>
          </div>
          <div class="color-swatch-box">
            <div class="color-swatch-fill" style="background:${mixed.hex};"></div>
            <strong style="font-size:13.5px;">Racikan Raka</strong>
            <div style="font-size:11.5px;color:${isPass ? 'var(--sage)' : 'var(--ink-soft)'};font-weight:800;">
              ${isPass ? '✨ Sudah pas! Siap kirim' : `${m.drops.length} / 6 tetes tinta`}
            </div>
          </div>
        </div>

        <div class="jp-context-clue" style="margin:0 0 8px;">💡 ${target.hint}</div>

        <div class="drop-slots">
          ${Array.from({ length: 6 })
            .map((_, idx) => {
              const dropId = m.drops[idx];
              const bottle = PAINT_BOTTLES.find((b) => b.id === dropId);
              return `<span class="drop-dot" style="${bottle ? `background:${bottle.hex};` : ''}" title="${bottle ? bottle.label : 'Kosong'}"></span>`;
            })
            .join('')}
        </div>

        ${
          m.feedback
            ? `<div style="font-size:12.5px;font-weight:800;color:var(--teal);margin:6px 0;text-align:center;">${m.feedback}</div>`
            : ''
        }

        <div class="paint-bottles">
          ${PAINT_BOTTLES.map(
            (b) => `
              <button class="paint-btn" data-action="color-drop" data-color="${b.id}" ${m.drops.length >= 6 ? 'disabled' : ''}>
                <span class="paint-cap" style="background:${b.hex};"></span>
                <span>${b.jp}</span>
                <span style="font-size:10.5px;color:var(--ink-soft);">${b.label}</span>
              </button>
            `
          ).join('')}
        </div>

        <div class="modal-footer">
          <div style="display:flex;gap:8px;">
            <button class="btn btn-sm" data-action="color-reset" ${m.drops.length === 0 ? 'disabled' : ''}>🔄 Ulangi</button>
            <button class="btn btn-sm" data-action="color-skip">Lewati →</button>
          </div>
          <button class="btn btn-primary" data-action="color-submit" ${isPass ? '' : 'disabled'}>
            ${isPass ? '✨ Pas! Kirim Warna' : 'Capai ≥82% untuk Kirim'}
          </button>
        </div>
      </div>
    </div>
  `;
}

export function renderFlashcardReviewHTML(state: GameState, m: FlashcardReviewModalState): string {
  const total = m.vocabIds.length;
  if (total === 0) {
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:520px;">
          <div class="modal-header">
            <h2>🃏 Flashcard Review</h2>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>
          <p style="font-size:14px;">Belum ada kosakata di deck ini. Ngobrol dengan warga kota atau buka Pelajaran Hiragana dulu ya!</p>
          <div class="modal-footer">
            <span></span>
            <button class="btn btn-primary" data-action="close-modal">Tutup</button>
          </div>
        </div>
      </div>
    `;
  }

  if (m.finished) {
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:560px;">
          <div class="modal-header">
            <div>
              <h2>🃏 Review Flashcard Selesai!</h2>
              <p class="modal-subtitle">${m.deckTitle} · Ingat: <strong>${m.rememberedCount}</strong> · Ulang Lagi: <strong>${m.needMoreCount}</strong></p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          <div class="jp-dialogue-box" style="background:#eef8ec;border-color:var(--sage);">
            <p style="margin:0;font-size:14.5px;line-height:1.55;">
              ${
                m.masteredNowIds.length > 0
                  ? `Mantap! <strong>${m.masteredNowIds.length} kata</strong> baru saja naik status jadi <strong>✓ Hafal</strong>! Di interaksi berikutnya, arti dalam kurungnya akan otomatis disembunyikan dan game akan mengenalkan kata baru.`
                  : 'Review tersimpan! Kata yang masih perlu latihan akan tetap menampilkan arti dalam kurung di interaksi berikutnya agar makin nempel.'
              }
            </p>
            ${
              m.masteredNowIds.length > 0
                ? `<p style="margin:8px 0 0;font-size:12.5px;font-weight:800;color:var(--teal);">
                    ✨ Sudah Hafal: ${m.masteredNowIds
                      .map((id) => (JP_VOCAB[id] ? `${JP_VOCAB[id].jp} (${JP_VOCAB[id].romaji})` : ''))
                      .filter(Boolean)
                      .join(' · ')}
                  </p>`
                : ''
            }
          </div>

          <div class="modal-footer">
            <button class="btn btn-sm" data-action="open-vocab">📖 Lihat Semua Kosakata</button>
            <button class="btn btn-primary" data-action="close-modal">Lanjut Jelajah →</button>
          </div>
        </div>
      </div>
    `;
  }

  const vocabId = m.vocabIds[m.index];
  const entry = JP_VOCAB[vocabId];
  const exp = getVocabExposure(state, vocabId);
  const mastered = isVocabMastered(state, vocabId);
  const scriptLabel = entry ? getScriptLabel(getVocabScript(entry)) : '';

  return `
    <div class="modal-backdrop">
      <div class="parchment-modal" style="max-width:580px;">
        <div class="modal-header">
          <div>
            <h2>🃏 Flashcard Review — ${m.deckTitle}</h2>
            <p class="modal-subtitle">Kartu <strong>${m.index + 1} / ${total}</strong> · ${scriptLabel} · Muncul ${exp.exposures}/${MASTERY_EXPOSURE_THRESHOLD}×</p>
          </div>
          <button class="btn btn-sm" data-action="close-modal">✕</button>
        </div>

        <div class="progress-bar-wrap" style="height:9px;">
          <div class="progress-bar-fill" style="width:${Math.round((m.index / total) * 100)}%"></div>
        </div>

        ${
          m.lastFeedback
            ? `<div style="font-size:12.5px;font-weight:800;color:var(--teal);margin:6px 0;text-align:center;">${m.lastFeedback}</div>`
            : ''
        }

        ${
          entry
            ? `
              <div class="flashcard-flip-card ${m.flipped ? 'is-flipped' : ''}" data-action="flip-review-card">
                <div class="flashcard-meta-row">
                  <span class="gv-badge ${mastered ? 'mastered' : 'learning'}">${mastered ? '✓ Sudah Hafal (Arti Disembunyikan)' : `Belajar (${exp.exposures}/${MASTERY_EXPOSURE_THRESHOLD})`}</span>
                  <div style="display:flex;align-items:center;gap:6px;">
                    <span style="font-size:11.5px;font-weight:800;color:var(--ink-soft);">${scriptLabel}</span>
                    <button class="btn-speak" data-action="speak-jp" data-speak="${entry.jp.replace(/"/g, '')}" title="Dengar pelafalan Jepang (ja-JP)">🔊</button>
                  </div>
                </div>
                <div class="flashcard-jp" style="font-size:34px;margin:14px 0 8px;">${entry.jp}</div>
                ${
                  m.flipped
                    ? `
                      <div class="flashcard-answer-reveal">
                        <div class="flashcard-romaji" style="font-size:17px;">${entry.romaji}</div>
                        <div class="flashcard-meaning">${entry.meaning}</div>
                        <div class="flashcard-hint" style="margin-top:6px;">💡 ${entry.hint}</div>
                      </div>
                    `
                    : `
                      <div class="flashcard-hint" style="margin-top:6px;">💡 Petunjuk: ${entry.hint}</div>
                      <div style="margin-top:12px;font-size:12.5px;font-weight:800;color:var(--teal);">👆 Ketuk kartu atau tombol di bawah untuk membalik & cek artinya</div>
                    `
                }
              </div>
            `
            : ''
        }

        <div class="modal-footer" style="margin-top:12px;">
          ${
            m.flipped
              ? `
                <button class="btn" data-action="rate-review-card" data-remembered="0" style="border-color:var(--coral);color:#8f2d1b;">
                  🤔 Masih Lupa (Tampilkan Arti Lagi)
                </button>
                <button class="btn btn-primary" data-action="rate-review-card" data-remembered="1">
                  ✅ Sudah Ingat! (Hilangkan Arti +7 XP)
                </button>
              `
              : `
                <span style="font-size:12px;color:var(--ink-soft);">Coba ingat bacaan & artinya dulu sebelum membalik kartu!</span>
                <button class="btn btn-primary" data-action="flip-review-card">🔄 Balik Kartu</button>
              `
          }
        </div>
      </div>
    </div>
  `;
}

export function renderScriptLessonHTML(_state: GameState, m: ScriptLessonModalState): string {
  const l = m.lesson;
  const stageBadge = getScriptLabel(l.stage);

  if (m.phase === 'done' && m.result) {
    const idsAttr = m.result.unlockedVocabIds.join(',');
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:580px;">
          <div class="modal-header">
            <div>
              <h2>🎓 Pelajaran Selesai — ${l.title}</h2>
              <p class="modal-subtitle">${stageBadge} · Skor Latihan: <strong>${m.correctCount} / ${l.quiz.length}</strong></p>
            </div>
            <button class="btn btn-sm" data-action="close-modal">✕</button>
          </div>

          ${
            m.result.stageCompletedLabel
              ? `<div class="rank-banner">🎉 ${m.result.stageCompletedLabel}</div>`
              : ''
          }

          <div class="jp-dialogue-box" style="background:#eef8ec;border-color:var(--sage);">
            <p style="margin:0;font-size:14.5px;line-height:1.55;">
              Keren! Kamu mendapat <strong>+${m.result.xp} XP Bahasa</strong> dan membuka kosakata baru untuk dilatih di Flashcard:
            </p>
            ${
              m.result.unlockedVocabIds.length > 0
                ? `<p style="margin:8px 0 0;font-size:13px;font-weight:800;color:var(--teal);">
                    📖 ${m.result.unlockedVocabIds
                      .map((id) => (JP_VOCAB[id] ? `${JP_VOCAB[id].jp} (${JP_VOCAB[id].romaji} — ${JP_VOCAB[id].meaning})` : ''))
                      .filter(Boolean)
                      .join(' · ')}
                  </p>`
                : ''
            }
          </div>

          <div class="modal-footer">
            ${
              m.result.unlockedVocabIds.length > 0
                ? `<button class="btn btn-sm btn-sage" data-action="open-flashcard-review" data-vocab-ids="${idsAttr}">🃏 Review Flashcard</button>`
                : '<span></span>'
            }
            <button class="btn btn-primary" data-action="open-script-track">Lanjut Kurikulum Aksara →</button>
          </div>
        </div>
      </div>
    `;
  }

  if (m.phase === 'quiz') {
    const q = l.quiz[m.quizIndex];
    return `
      <div class="modal-backdrop">
        <div class="parchment-modal" style="max-width:580px;">
          <div class="modal-header">
            <div>
              <h2>✍️ Latihan ${l.title}</h2>
              <p class="modal-subtitle">${stageBadge} · Soal <strong>${m.quizIndex + 1} / ${l.quiz.length}</strong> · Benar: ${m.correctCount}</p>
            </div>
            <button class="btn btn-sm" data-action="open-script-track">← Kurikulum</button>
          </div>

          <div class="progress-bar-wrap" style="height:9px;">
            <div class="progress-bar-fill" style="width:${Math.round((m.quizIndex / l.quiz.length) * 100)}%"></div>
          </div>

          ${
            m.lastFeedback
              ? `<div style="font-size:12.5px;font-weight:800;color:var(--teal);margin:6px 0;">${m.lastFeedback}</div>`
              : ''
          }

          <div class="flashcard-box">
            <div style="display:flex;justify-content:center;align-items:center;gap:8px;">
              <div class="flashcard-jp" style="font-size:40px;">${q.promptChar}</div>
              <button class="btn-speak" data-action="speak-jp" data-speak="${q.promptChar.replace(/"/g, '')}" title="Dengar pelafalan Jepang (ja-JP)">🔊</button>
            </div>
            <div class="flashcard-hint">💡 ${q.promptHint}</div>
          </div>

          <div style="font-size:13px;font-weight:800;margin:10px 0 6px;">Bagaimana bacaan / arti karakter di atas?</div>
          <div class="option-list">
            ${q.choices
              .map(
                (choice) => `
                <button class="btn option-btn" data-action="answer-script-quiz" data-choice="${choice}">
                  🔤 ${choice}
                </button>
              `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  // Phase: 'study'
  return `
    <div class="modal-backdrop">
      <div class="parchment-modal" style="max-width:640px;">
        <div class="modal-header">
          <div>
            <h2>📚 ${l.title}</h2>
            <p class="modal-subtitle">${stageBadge} · ${l.subtitle}</p>
          </div>
          <button class="btn btn-sm" data-action="open-script-track">← Kurikulum</button>
        </div>

        <p style="font-size:13.5px;color:var(--ink-soft);margin:0 0 10px;line-height:1.5;">
          Pelajari 5 karakter dasar di bawah ini (ketuk <strong>🔊</strong> untuk mendengar pelafalan aslinya!), lalu lanjut ke latihan singkat 3 soal!
        </p>

        <div class="script-char-grid">
          ${l.cards
            .map(
              (c) => `
              <div class="script-char-card">
                <div style="display:flex;justify-content:flex-end;">
                  <button class="btn-speak" data-action="speak-jp" data-speak="${c.exampleJp.replace(/"/g, '')}" title="Dengar pelafalan ${c.exampleJp}">🔊</button>
                </div>
                <div class="script-char-glyph">${c.char}</div>
                <div class="script-char-romaji">${c.romaji}</div>
                <div class="script-char-mnemonic">${c.mnemonic}</div>
                <div class="script-char-example"><strong>${c.exampleJp}</strong> (${c.exampleMeaning})</div>
              </div>
            `
            )
            .join('')}
        </div>

        <div class="modal-footer">
          <span style="font-size:12px;color:var(--ink-soft);">Hadiah selesai: +${l.rewardXp} XP Bahasa & buka kosakata baru!</span>
          <button class="btn btn-primary" data-action="start-script-quiz">Mulai Latihan 3 Soal →</button>
        </div>
      </div>
    </div>
  `;
}


