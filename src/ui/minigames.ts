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
import { formatSentenceWithVocab, isVocabUnderstood } from '../engine/languageSystem';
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
  translatedCurrent: boolean;
  lastFeedback: string | null;
  finished?: {
    yen: number;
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

export interface StoryEventModalState {
  type: 'story_event';
  event: StoryEvent;
  translated: boolean;
  advanceSlotOnClose: boolean;
  outcome?: {
    title: string;
    text: string;
    learnedIds: string[];
  };
}

export function buildFlashcardQuiz(state: GameState): FlashcardQuestion[] {
  const unlearned = JP_VOCAB_LIST.filter((v) => !state.learnedVocab.includes(v.id));
  const learned = JP_VOCAB_LIST.filter((v) => state.learnedVocab.includes(v.id));

  // Mix: prioritize 2 unlearned + 1 learned (or fallback to any 3 unique words)
  const shuffledUnlearned = [...unlearned].sort(() => Math.random() - 0.5);
  const shuffledLearned = [...learned].sort(() => Math.random() - 0.5);
  const picked: VocabEntry[] = [];

  for (const v of shuffledUnlearned) {
    if (picked.length < 2) picked.push(v);
  }
  for (const v of shuffledLearned) {
    if (picked.length < 3) picked.push(v);
  }
  for (const v of [...JP_VOCAB_LIST].sort(() => Math.random() - 0.5)) {
    if (picked.length < 3 && !picked.some((p) => p.id === v.id)) {
      picked.push(v);
    }
  }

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
              <p class="modal-subtitle">Akurasi sortir: <strong>${m.correctCount} / ${total} paket tepat</strong></p>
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
  const v = JP_VOCAB[parcel.vocabId];
  const known = isVocabUnderstood(state, parcel.vocabId, m.translatedCurrent);

  return `
    <div class="modal-backdrop">
      <div class="parchment-modal" style="max-width:600px;">
        <div class="modal-header">
          <div>
            <h2>📦 Minigame Sortir Paket Gudang</h2>
            <p class="modal-subtitle">Paket <strong>${m.index + 1} / ${total}</strong> · Benar sejauh ini: ${m.correctCount}</p>
          </div>
          <span class="queue-badge">Senpai Sato</span>
        </div>

        <div class="progress-bar-wrap" style="height:9px;">
          <div class="progress-bar-fill" style="width:${Math.round((m.index / total) * 100)}%"></div>
        </div>

        ${
          m.lastFeedback
            ? `<div style="font-size:12.5px;font-weight:800;color:var(--teal);margin:6px 0;">${m.lastFeedback}</div>`
            : ''
        }

        <div class="parcel-card">
          <div class="parcel-icon">${parcel.visualIcon}</div>
          <div style="flex:1;min-width:0;">
            <div class="jp-speaker">Stiker pada Kardus</div>
            <div class="jp-sentence">
              ${
                known
                  ? `<mark class="jp-inline-known">${parcel.labelJp} <small>(${v.romaji}: ${v.meaning})</small></mark>`
                  : `<mark class="jp-inline-unknown">${parcel.labelJp}</mark>`
              }
            </div>
            <div class="jp-context-clue">${parcel.visualHint}</div>
          </div>
        </div>

        <div style="font-size:13px;font-weight:800;margin:10px 0 6px;">Taruh paket ini ke rak mana?</div>
        <div class="sort-zones">
          <button class="btn option-btn" data-action="sort-parcel" data-zone="fragile">
            🏺 Rak Atas Hati-Hati (Pecah Belah / Jangan Dibalik)
          </button>
          <button class="btn option-btn" data-action="sort-parcel" data-zone="cold">
            🧊 Ruang Pendingin / Chiller (Bahan Dingin)
          </button>
          <button class="btn option-btn" data-action="sort-parcel" data-zone="express">
            ⚡ Jalur Kirim Kilat (Sangat Mendesak / Terjadwal)
          </button>
        </div>

        <div class="modal-footer">
          <button class="btn btn-sm btn-sage" data-action="translate-parcel" ${known ? 'disabled' : ''}>
            📱 ${known ? 'Label sudah dipahami!' : 'Cek Stiker di Kamus HP (-2 Mental)'}
          </button>
          <span style="font-size:12px;color:var(--ink-soft);">Akurasi tinggi = bonus gaji & kepercayaan Senpai</span>
        </div>
      </div>
    </div>
  `;
}

export function renderFreelanceBuilderHTML(state: GameState, m: FreelanceBuilderModalState): string {
  const b = m.brief;
  const allKnown = b.vocabIds.every((id) => isVocabUnderstood(state, id, m.translated));
  const allSelected = b.specs.every((sp) => Boolean(m.selections[sp.key]));

  return `
    <div class="modal-backdrop">
      <div class="parchment-modal">
        <div class="modal-header">
          <div>
            <h2>💻 ${b.title}</h2>
            <p class="modal-subtitle">Klien: ${b.clientName} · Potensi bayaran dasar: ¥${b.rewardYen.toLocaleString('id-ID')}</p>
          </div>
        </div>

        <div class="jp-dialogue-box">
          <div class="jp-speaker">Pesan Brief Klien</div>
          <div class="jp-sentence">
            「${formatSentenceWithVocab(state, b.jpBrief, b.vocabIds, m.translated)}」
          </div>
          <div class="jp-context-clue">${b.contextHint}</div>
        </div>

        ${
          m.result
            ? `
              ${
                m.result.promotedLabel
                  ? `<div class="rank-banner">🏅 NAIK JENJANG KARIER! Kini kamu: <strong>${m.result.promotedLabel}</strong></div>`
                  : ''
              }
              <div class="receipt-card">
                <div class="receipt-head">
                  <strong>レシート · INVOICE FREELANCE</strong>
                  <small>${b.clientName} · Hari ${state.day}</small>
                </div>
                <div class="receipt-row"><span>Spesifikasi Cocok</span><span>${m.result.matched} / ${m.result.total}</span></div>
                <div class="receipt-row"><span>XP Bahasa & Keakraban</span><span>+${m.result.xp} XP · +${m.result.bond} Klien</span></div>
                ${
                  m.result.bonusNote
                    ? `<div class="receipt-row" style="color:var(--teal);"><span>Bonus Karier & Streak</span><span>${m.result.bonusNote}</span></div>`
                    : ''
                }
                <div class="receipt-total"><span>TOTAL DIBAYAR</span><span>+¥${m.result.yen.toLocaleString('id-ID')}</span></div>
                ${renderStampStripHTML(m.result.stampInfo)}
              </div>
              <div class="jp-dialogue-box" style="background:${m.result.matched === m.result.total ? '#eef8ec' : '#fff3e8'};border-color:${m.result.matched === m.result.total ? 'var(--sage)' : 'var(--coral)'};">
                <p style="margin:0;font-size:14px;line-height:1.5;">${m.result.feedback}</p>
              </div>
              <div class="modal-footer">
                <span></span>
                <button class="btn btn-primary" data-action="finish-work">Tutup Laptop →</button>
              </div>
            `
            : `
              <div class="spec-builder">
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

              <div class="modal-footer">
                <button class="btn btn-sm btn-sage" data-action="translate-brief" ${allKnown ? 'disabled' : ''}>
                  📱 ${allKnown ? 'Kata kunci brief sudah terbaca!' : 'Terjemahkan Brief (-4 Mental)'}
                </button>
                <button class="btn btn-primary" data-action="submit-brief" ${allSelected ? '' : 'disabled'}>
                  ${allSelected ? '🚀 Kirim Hasil ke Klien' : 'Pilih semua spesifikasi dulu'}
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
          <div class="flashcard-jp">${q.vocab.jp}</div>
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

  return `
    <div class="modal-backdrop">
      <div class="parchment-modal" style="max-width:590px;">
        <div class="modal-header">
          <div>
            <h2>${ev.icon} ${ev.title}</h2>
            <p class="modal-subtitle">${ev.speaker}</p>
          </div>
          ${!m.outcome && ev.location !== 'morning' ? `<button class="btn btn-sm" data-action="close-modal">✕</button>` : ''}
        </div>

        <p style="font-size:14.5px;line-height:1.6;margin:0 0 10px;">${ev.narrative}</p>

        ${
          ev.jpQuote
            ? `
              <div class="jp-dialogue-box">
                <div class="jp-speaker">${ev.speaker}</div>
                <div class="jp-sentence">
                  ${formatSentenceWithVocab(state, ev.jpQuote, vocabIds, m.translated)}
                </div>
                ${ev.contextClue ? `<div class="jp-context-clue">${ev.contextClue}</div>` : ''}
              </div>
            `
            : ''
        }

        ${
          m.outcome
            ? `
              <div class="jp-dialogue-box" style="background:#eef8ec;border-color:var(--sage);">
                <strong>${m.outcome.title}</strong>
                <p style="margin:6px 0 0;font-size:14px;line-height:1.55;">${m.outcome.text}</p>
                ${
                  m.outcome.learnedIds.length > 0
                    ? `<p style="margin:8px 0 0;font-size:12.5px;color:var(--sage);font-weight:800;">
                        📖 Kosakata tercatat: ${m.outcome.learnedIds
                          .map((id) => (JP_VOCAB[id] ? `${JP_VOCAB[id].jp} (${JP_VOCAB[id].meaning})` : ''))
                          .filter(Boolean)
                          .join(' · ')}
                      </p>`
                    : ''
                }
              </div>
              <div class="modal-footer">
                <span></span>
                <button class="btn btn-primary" data-action="close-story-event">Lanjutkan →</button>
              </div>
            `
            : `
              <div class="option-list">
                ${ev.choices
                  .map((ch) => {
                    const cantAfford = Boolean(ch.requiresYen && state.yen < ch.requiresYen);
                    return `
                      <button class="btn option-btn" data-action="choose-story-option" data-choice="${ch.id}" ${cantAfford ? 'disabled' : ''}>
                        👉 ${ch.label} ${cantAfford ? `(Butuh ¥${ch.requiresYen?.toLocaleString('id-ID')})` : ''}
                      </button>
                    `;
                  })
                  .join('')}
              </div>
              ${
                vocabIds.length > 0
                  ? `
                    <div class="modal-footer">
                      <button class="btn btn-sm btn-sage" data-action="translate-story" ${allKnown ? 'disabled' : ''}>
                        📱 ${allKnown ? 'Kata kunci sudah kamu pahami!' : 'Cek Kosakata di Kamus HP (-2 Mental)'}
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

