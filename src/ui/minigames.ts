import type {
  CashierPrompt,
  FreelanceBrief,
  GameState,
  KonbiniProduct,
  ParcelItem,
  StoryEvent,
} from '../types/game';
import { JP_VOCAB } from '../packs/jp/vocab';
import { formatSentenceWithVocab, isVocabUnderstood } from '../engine/languageSystem';

export interface KonbiniCashierModalState {
  type: 'konbini_cashier';
  product: KonbiniProduct;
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
  finished?: { yen: number; xp: number; bond: number; summary: string };
}

export interface FreelanceBuilderModalState {
  type: 'freelance_builder';
  brief: FreelanceBrief;
  selections: Record<string, string>;
  translated: boolean;
  result?: { matched: number; total: number; yen: number; xp: number; bond: number; feedback: string };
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
            <p class="modal-subtitle">Membeli: ${m.product.icon} ${JP_VOCAB[m.product.vocabId].jp} (¥${m.product.price})</p>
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
                <button class="btn btn-primary" data-action="finish-konbini">Kembali ke Kamar →</button>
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

          <div class="jp-dialogue-box" style="background:#eef8ec;border-color:var(--sage);">
            <div class="jp-speaker">Senpai Sato</div>
            <p style="margin:0;font-size:14.5px;line-height:1.55;">${m.finished.summary}</p>
            <p style="margin:10px 0 0;font-size:13px;font-weight:800;color:var(--sage);">
              +¥${m.finished.yen.toLocaleString('id-ID')} · +${m.finished.xp} XP Bahasa · +${m.finished.bond} Keakraban Senpai
            </p>
          </div>

          <div class="modal-footer">
            <span></span>
            <button class="btn btn-primary" data-action="finish-work">Pulang ke Kamar →</button>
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
            ⚡ Jalur Kirim Kilat (Sangat Mendesak)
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
            <p class="modal-subtitle">Klien: ${b.clientName} · Potensi bayaran: ¥${b.rewardYen.toLocaleString('id-ID')}</p>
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
              <div class="jp-dialogue-box" style="background:${m.result.matched === m.result.total ? '#eef8ec' : '#fff3e8'};border-color:${m.result.matched === m.result.total ? 'var(--sage)' : 'var(--coral)'};">
                <strong>Evaluasi Klien (${m.result.matched}/${m.result.total} spesifikasi cocok)</strong>
                <p style="margin:6px 0 0;font-size:14px;line-height:1.5;">${m.result.feedback}</p>
                <p style="margin:8px 0 0;font-size:13px;font-weight:800;color:var(--sage);">
                  +¥${m.result.yen.toLocaleString('id-ID')} · +${m.result.xp} XP Bahasa · +${m.result.bond} Keakraban Klien
                </p>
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
