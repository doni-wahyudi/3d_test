import type { GameState, VocabEntry } from '../types/game';
import { JP_VOCAB } from '../packs/jp/vocab';

export interface LanguageLevelInfo {
  level: number;
  title: string;
  nextThreshold: number;
  prevThreshold: number;
  progressPct: number;
}

const THRESHOLDS = [0, 50, 130, 230];
const TITLES = [
  'Lv.0 — Nol (Baru Tiba)',
  'Lv.1 — Survival (Kata Harian)',
  'Lv.2 — Percakapan Dasar',
  'Lv.3 — Mandiri & Profesional',
];

export function getLanguageLevel(xp: number): LanguageLevelInfo {
  let level = 0;
  for (let i = THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= THRESHOLDS[i]) {
      level = i;
      break;
    }
  }
  const prevThreshold = THRESHOLDS[level];
  const nextThreshold = level < THRESHOLDS.length - 1 ? THRESHOLDS[level + 1] : 350;
  const progressPct = Math.min(100, Math.round(((xp - prevThreshold) / Math.max(1, nextThreshold - prevThreshold)) * 100));

  return {
    level,
    title: TITLES[level],
    nextThreshold,
    prevThreshold,
    progressPct,
  };
}

export function isVocabUnderstood(state: GameState, vocabId: string, forceTranslated = false): boolean {
  if (forceTranslated) return true;
  if (state.learnedVocab.includes(vocabId)) return true;
  const entry = JP_VOCAB[vocabId];
  if (!entry) return false;
  const info = getLanguageLevel(state.stats.bahasaXp);
  return info.level >= entry.minLevelAuto;
}

export function learnVocab(state: GameState, vocabId: string): boolean {
  if (!JP_VOCAB[vocabId]) return false;
  if (state.learnedVocab.includes(vocabId)) return false;
  state.learnedVocab.push(vocabId);
  return true;
}

export function formatVocabChipHTML(
  state: GameState,
  vocabId: string,
  forceTranslated = false
): string {
  const entry: VocabEntry | undefined = JP_VOCAB[vocabId];
  if (!entry) return '';
  const known = isVocabUnderstood(state, vocabId, forceTranslated);
  if (known) {
    return `
      <span class="jp-chip jp-known" title="${entry.romaji} — ${entry.meaning}">
        <span class="jp-kanji">${entry.jp}</span>
        <span class="jp-sub">${entry.romaji} · <strong>${entry.meaning}</strong></span>
      </span>
    `;
  }
  return `
    <span class="jp-chip jp-unknown" title="Belum dipahami — gunakan Translate HP atau tebak dari konteks">
      <span class="jp-kanji">${entry.jp}</span>
      <span class="jp-sub jp-blur">??? (belum paham)</span>
    </span>
  `;
}

export function formatSentenceWithVocab(
  state: GameState,
  jpSentence: string,
  vocabIds: string[],
  forceTranslated = false
): string {
  let html = jpSentence;
  for (const vid of vocabIds) {
    const v = JP_VOCAB[vid];
    if (!v) continue;
    const known = isVocabUnderstood(state, vid, forceTranslated);
    const replacement = known
      ? `<mark class="jp-inline-known">${v.jp} <small>(${v.romaji}: ${v.meaning})</small></mark>`
      : `<mark class="jp-inline-unknown">${v.jp}</mark>`;
    html = html.replace(v.jp, replacement);
  }
  return html;
}
