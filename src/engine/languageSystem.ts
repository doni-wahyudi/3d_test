import type {
  GameState,
  ScriptProgress,
  ScriptStage,
  VocabEntry,
  VocabExposureState,
} from '../types/game';
import { JP_VOCAB, JP_VOCAB_LIST } from '../packs/jp/vocab';
import { getLessonsByStage, SCRIPT_LESSONS } from '../packs/jp/scriptCurriculum';

export interface LanguageLevelInfo {
  level: number;
  title: string;
  nextThreshold: number;
  prevThreshold: number;
  progressPct: number;
}

export interface InteractionVocabSpot {
  entry: VocabEntry;
  script: ScriptStage;
  exposures: number;
  reviews: number;
  /** True when the player still sees "(romaji — arti)" in parentheses */
  showMeaningInParens: boolean;
  /** True when this exact exposure transitioned the word into mastered state */
  justMastered: boolean;
  /** True on very first encounter */
  isNew: boolean;
}

const THRESHOLDS = [0, 50, 130, 230];
const TITLES = [
  'Lv.0 — Nol (Baru Tiba)',
  'Lv.1 — Survival (Kata Harian)',
  'Lv.2 — Percakapan Dasar',
  'Lv.3 — Mandiri & Profesional',
];

export const MASTERY_EXPOSURE_THRESHOLD = 3;

export function createInitialScriptProgress(): ScriptProgress {
  return {
    hiraganaLessonsDone: [],
    katakanaLessonsDone: [],
    kanjiLessonsDone: [],
    hiraganaDone: false,
    katakanaDone: false,
    kanjiDone: false,
  };
}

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
  const progressPct = Math.min(
    100,
    Math.round(((xp - prevThreshold) / Math.max(1, nextThreshold - prevThreshold)) * 100)
  );

  return {
    level,
    title: TITLES[level],
    nextThreshold,
    prevThreshold,
    progressPct,
  };
}

export function getVocabScript(entry: VocabEntry): ScriptStage {
  if (entry.script) return entry.script;
  // Detect Kanji unicode range (CJK Unified Ideographs)
  if (/[\u4E00-\u9FFF]/.test(entry.jp)) return 'kanji';
  // Detect Katakana
  if (/[\u30A0-\u30FF]/.test(entry.jp)) return 'katakana';
  return 'hiragana';
}

export function getScriptLabel(stage: ScriptStage): string {
  if (stage === 'hiragana') return 'あ Hiragana';
  if (stage === 'katakana') return 'ア Katakana';
  return '漢 Kanji';
}

export function getActiveScriptStage(state: GameState): ScriptStage {
  const sp = state.scriptProgress;
  if (!sp || !sp.hiraganaDone) return 'hiragana';
  if (!sp.katakanaDone) return 'katakana';
  return 'kanji';
}

export function isScriptStageUnlocked(state: GameState, stage: ScriptStage): boolean {
  const sp = state.scriptProgress;
  if (stage === 'hiragana') return true;
  if (stage === 'katakana') return Boolean(sp?.hiraganaDone);
  return Boolean(sp?.hiraganaDone && sp?.katakanaDone);
}

export function getStageLessonStats(
  state: GameState,
  stage: ScriptStage
): { done: number; total: number; completed: boolean } {
  const total = getLessonsByStage(stage).length;
  const sp = state.scriptProgress;
  const list =
    stage === 'hiragana'
      ? sp?.hiraganaLessonsDone ?? []
      : stage === 'katakana'
        ? sp?.katakanaLessonsDone ?? []
        : sp?.kanjiLessonsDone ?? [];
  const done = list.length;
  const completed =
    stage === 'hiragana'
      ? Boolean(sp?.hiraganaDone)
      : stage === 'katakana'
        ? Boolean(sp?.katakanaDone)
        : Boolean(sp?.kanjiDone);
  return { done, total, completed };
}

export function completeScriptLesson(
  state: GameState,
  lessonId: string
): {
  newlyCompletedLesson: boolean;
  stageCompleted: ScriptStage | null;
  rewardXp: number;
  unlockedVocabIds: string[];
} {
  const lesson = SCRIPT_LESSONS.find((l) => l.id === lessonId);
  if (!lesson) {
    return { newlyCompletedLesson: false, stageCompleted: null, rewardXp: 0, unlockedVocabIds: [] };
  }
  const sp = state.scriptProgress;
  const arr =
    lesson.stage === 'hiragana'
      ? sp.hiraganaLessonsDone
      : lesson.stage === 'katakana'
        ? sp.katakanaLessonsDone
        : sp.kanjiLessonsDone;

  let newlyCompletedLesson = false;
  if (!arr.includes(lesson.id)) {
    arr.push(lesson.id);
    newlyCompletedLesson = true;
  }

  const stageLessons = getLessonsByStage(lesson.stage);
  const allDone = stageLessons.every((l) => arr.includes(l.id));
  let stageCompleted: ScriptStage | null = null;
  if (allDone) {
    if (lesson.stage === 'hiragana' && !sp.hiraganaDone) {
      sp.hiraganaDone = true;
      stageCompleted = 'hiragana';
    } else if (lesson.stage === 'katakana' && !sp.katakanaDone) {
      sp.katakanaDone = true;
      stageCompleted = 'katakana';
    } else if (lesson.stage === 'kanji' && !sp.kanjiDone) {
      sp.kanjiDone = true;
      stageCompleted = 'kanji';
    }
  }

  const unlockedVocabIds: string[] = [];
  for (const vid of lesson.unlockVocabIds) {
    if (JP_VOCAB[vid]) {
      learnVocab(state, vid);
      const prog = ensureVocabProgress(state, vid);
      if (prog.exposures === 0) {
        prog.exposures = 1;
        prog.lastSeenDay = state.day;
      }
      unlockedVocabIds.push(vid);
    }
  }
  if (unlockedVocabIds.length > 0) {
    state.recentVocabIds = unlockedVocabIds.slice(0, 2);
  }

  const rewardXp = newlyCompletedLesson ? lesson.rewardXp + (stageCompleted ? 15 : 0) : 6;
  return { newlyCompletedLesson, stageCompleted, rewardXp, unlockedVocabIds };
}

export function ensureVocabProgress(state: GameState, vocabId: string): VocabExposureState {
  if (!state.vocabProgress) {
    state.vocabProgress = {};
  }
  if (!state.vocabProgress[vocabId]) {
    state.vocabProgress[vocabId] = {
      exposures: 0,
      reviews: 0,
      mastered: false,
      lastSeenDay: state.day,
    };
  }
  return state.vocabProgress[vocabId];
}

export function getVocabExposure(state: GameState, vocabId: string): VocabExposureState {
  return (
    state.vocabProgress?.[vocabId] ?? {
      exposures: state.learnedVocab.includes(vocabId) ? 1 : 0,
      reviews: 0,
      mastered: false,
      lastSeenDay: 1,
    }
  );
}

export function isVocabMastered(state: GameState, vocabId: string): boolean {
  const prog = state.vocabProgress?.[vocabId];
  if (!prog) return false;
  return prog.mastered || prog.exposures >= MASTERY_EXPOSURE_THRESHOLD || prog.reviews >= 2;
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

function getStagePriorityOrder(state: GameState): ScriptStage[] {
  const sp = state.scriptProgress;
  if (!sp?.hiraganaDone) return ['hiragana', 'katakana', 'kanji'];
  if (!sp?.katakanaDone) return ['katakana', 'hiragana', 'kanji'];
  return ['kanji', 'katakana', 'hiragana'];
}

/**
 * Introduces up to `count` (default 2) gradual vocabulary words for an interaction.
 * - Prefers unmastered words from `preferredIds`.
 * - Once words are mastered (seen >= 3x or reviewed via Flashcard), automatically
 *   moves on to new unmastered words prioritized by the player's current script stage
 *   (Hiragana -> Katakana -> Kanji).
 * - Shows meaning in parentheses on exposures 1..2, then hides meaning once mastered!
 */
export function recordInteractionVocab(
  state: GameState,
  preferredIds: string[],
  count = 2
): InteractionVocabSpot[] {
  const pickedIds: string[] = [];
  const validPreferred = preferredIds.filter((id) => Boolean(JP_VOCAB[id]));

  // 1. Prefer unmastered words from the interaction's own preferred list
  for (const id of validPreferred) {
    if (pickedIds.length >= count) break;
    if (!pickedIds.includes(id) && !isVocabMastered(state, id)) {
      pickedIds.push(id);
    }
  }

  // 2. Automatically move on to new unmastered words matching current script progression
  if (pickedIds.length < count) {
    const stageOrder = getStagePriorityOrder(state);
    for (const stage of stageOrder) {
      if (pickedIds.length >= count) break;
      // First: words already seen 1-2x so the player reinforces them before mastering
      const inProgress = JP_VOCAB_LIST.filter(
        (v) =>
          getVocabScript(v) === stage &&
          !pickedIds.includes(v.id) &&
          !isVocabMastered(state, v.id) &&
          getVocabExposure(state, v.id).exposures > 0
      );
      for (const v of inProgress) {
        if (pickedIds.length >= count) break;
        pickedIds.push(v.id);
      }
      // Second: brand-new words from this script stage
      const brandNew = JP_VOCAB_LIST.filter(
        (v) =>
          getVocabScript(v) === stage &&
          !pickedIds.includes(v.id) &&
          !isVocabMastered(state, v.id) &&
          getVocabExposure(state, v.id).exposures === 0
      );
      for (const v of brandNew) {
        if (pickedIds.length >= count) break;
        pickedIds.push(v.id);
      }
    }
  }

  // 3. Fallback if literally every word is mastered: display up to `count` preferred words cleanly without parens
  if (pickedIds.length < count) {
    for (const id of validPreferred) {
      if (pickedIds.length >= count) break;
      if (!pickedIds.includes(id)) pickedIds.push(id);
    }
  }

  const spots: InteractionVocabSpot[] = [];
  for (const id of pickedIds) {
    const entry = JP_VOCAB[id];
    if (!entry) continue;
    const wasMastered = isVocabMastered(state, id);
    const prog = ensureVocabProgress(state, id);
    const isNew = prog.exposures === 0 && !state.learnedVocab.includes(id);

    learnVocab(state, id);
    prog.exposures += 1;
    prog.lastSeenDay = state.day;

    const nowMastered = prog.mastered || prog.exposures >= MASTERY_EXPOSURE_THRESHOLD || prog.reviews >= 2;
    if (nowMastered) {
      prog.mastered = true;
    }

    // Show meaning in parentheses on exposure 1 & 2; hide it once mastered (exposure >= 3 or reviewed)
    const showMeaningInParens = !wasMastered && prog.exposures < MASTERY_EXPOSURE_THRESHOLD;
    const justMastered = !wasMastered && nowMastered;

    spots.push({
      entry,
      script: getVocabScript(entry),
      exposures: prog.exposures,
      reviews: prog.reviews,
      showMeaningInParens,
      justMastered,
      isNew,
    });
  }

  if (pickedIds.length > 0) {
    state.recentVocabIds = [...pickedIds];
  }
  return spots;
}

export function reviewFlashcardVocab(
  state: GameState,
  vocabId: string,
  remembered: boolean
): { masteredNow: boolean; xpGained: number } {
  if (!JP_VOCAB[vocabId]) return { masteredNow: false, xpGained: 0 };
  learnVocab(state, vocabId);
  const prog = ensureVocabProgress(state, vocabId);
  prog.lastSeenDay = state.day;

  if (remembered) {
    prog.reviews += 1;
    prog.exposures = Math.max(prog.exposures, 1);
    const wasMastered = prog.mastered;
    // After positive review, mark mastered so parenthetical meanings disappear on future interactions
    if (prog.reviews >= 1) {
      prog.mastered = true;
    }
    const xpGained = wasMastered ? 3 : 7;
    return { masteredNow: !wasMastered && prog.mastered, xpGained };
  } else {
    prog.mastered = false;
    prog.exposures = Math.min(prog.exposures, 1);
    return { masteredNow: false, xpGained: 2 };
  }
}

export function getMasteredVocabCount(state: GameState): number {
  return JP_VOCAB_LIST.filter((v) => isVocabMastered(state, v.id)).length;
}

export function getNeedsReviewVocabIds(state: GameState): string[] {
  return state.learnedVocab.filter((id) => Boolean(JP_VOCAB[id]) && !isVocabMastered(state, id));
}

export function formatGradualTermHTML(state: GameState, vocabId: string, forceShowMeaning = false): string {
  const entry = JP_VOCAB[vocabId];
  if (!entry) return '';
  const mastered = isVocabMastered(state, vocabId);
  if (mastered && !forceShowMeaning) {
    return `<mark class="jp-inline-mastered" title="✓ Hafal! (${entry.romaji} — ${entry.meaning})">${entry.jp}</mark>`;
  }
  return `<mark class="jp-inline-known">${entry.jp} <small>(${entry.romaji} — ${entry.meaning})</small></mark>`;
}

export function isChoiceLanguageUnlocked(
  state: GameState,
  choice: { requiresScript?: ScriptStage; requiresVocabId?: string }
): { unlocked: boolean; reason: string | null } {
  if (choice.requiresScript) {
    const sp = state.scriptProgress;
    if (choice.requiresScript === 'hiragana' && !sp?.hiraganaDone) {
      return { unlocked: false, reason: 'Lulus Tahap 1: Hiragana dulu' };
    }
    if (choice.requiresScript === 'katakana' && !sp?.katakanaDone) {
      return { unlocked: false, reason: 'Lulus Tahap 2: Katakana dulu' };
    }
    if (choice.requiresScript === 'kanji' && !sp?.kanjiDone) {
      return { unlocked: false, reason: 'Lulus Tahap 3: Kanji Dasar dulu' };
    }
  }
  if (choice.requiresVocabId && !state.learnedVocab.includes(choice.requiresVocabId)) {
    const v = JP_VOCAB[choice.requiresVocabId];
    return { unlocked: false, reason: `Kenali kata ${v?.jp ?? choice.requiresVocabId} dulu` };
  }
  return { unlocked: true, reason: null };
}

export function renderInteractionVocabStripHTML(
  spots: InteractionVocabSpot[],
  title = 'Kosakata Interaksi Ini (2 Kata Bertahap)'
): string {
  if (!spots || spots.length === 0) return '';
  const idsAttr = spots.map((s) => s.entry.id).join(',');
  return `
    <div class="gradual-vocab-strip">
      <div class="gradual-vocab-head">
        <span>🗣️ <strong>${title}</strong></span>
        <button class="btn btn-sm btn-primary" data-action="open-flashcard-review" data-vocab-ids="${idsAttr}" style="padding:4px 10px;font-size:11.5px;">
          🃏 Review Flashcard
        </button>
      </div>
      <div class="gradual-vocab-list">
        ${spots
          .map((sp) => {
            const stageTag = getScriptLabel(sp.script);
            const speakBtn = `<button class="btn-speak" data-action="speak-jp" data-speak="${sp.entry.jp.replace(/"/g, '')}" title="Dengar pelafalan Jepang (ja-JP)" aria-label="Dengar pelafalan ${sp.entry.romaji}">🔊</button>`;
            if (!sp.showMeaningInParens) {
              return `
                <div class="gradual-vocab-pill mastered" title="Arti disembunyikan karena kamu sudah hafal! (${sp.entry.romaji}: ${sp.entry.meaning})">
                  <div class="gv-top">
                    <span class="gv-jp">${speakBtn} ${sp.entry.jp}</span>
                    <span class="gv-badge mastered">✓ Hafal · Arti Disembunyikan</span>
                  </div>
                  <div class="gv-sub">
                    ${stageTag} · ${
                      sp.justMastered
                        ? 'Baru saja hafal (3/3)! Interaksi berikut pindah ke kata baru.'
                        : 'Sudah hafal — hover/buka Flashcard bila ingin cek arti.'
                    }
                  </div>
                </div>
              `;
            }
            const stepLabel = sp.isNew
              ? `Baru! (1/${MASTERY_EXPOSURE_THRESHOLD})`
              : `Latihan (${sp.exposures}/${MASTERY_EXPOSURE_THRESHOLD})`;
            return `
              <div class="gradual-vocab-pill learning">
                <div class="gv-top">
                  <span class="gv-jp">${speakBtn} ${sp.entry.jp} <span class="gv-parens">(${sp.entry.romaji} — ${sp.entry.meaning})</span></span>
                  <span class="gv-badge learning">${stepLabel}</span>
                </div>
                <div class="gv-sub">${stageTag} · Arti dalam kurung akan hilang otomatis setelah 3× muncul atau lulus Flashcard</div>
              </div>
            `;
          })
          .join('')}
      </div>
    </div>
  `;
}

export function formatVocabChipHTML(
  state: GameState,
  vocabId: string,
  forceTranslated = false
): string {
  const entry: VocabEntry | undefined = JP_VOCAB[vocabId];
  if (!entry) return '';
  const mastered = isVocabMastered(state, vocabId);
  const known = isVocabUnderstood(state, vocabId, forceTranslated);
  if (mastered && !forceTranslated) {
    return `
      <span class="jp-chip jp-mastered" title="✓ Hafal! (${entry.romaji} — ${entry.meaning})">
        <span class="jp-kanji">${entry.jp}</span>
        <span class="jp-sub" style="color:var(--teal);font-weight:800;">✓ Hafal (arti disembunyikan)</span>
      </span>
    `;
  }
  if (known) {
    return `
      <span class="jp-chip jp-known" title="${entry.romaji} — ${entry.meaning}">
        <span class="jp-kanji">${entry.jp}</span>
        <span class="jp-sub">(${entry.romaji} — <strong>${entry.meaning}</strong>)</span>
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
    const mastered = isVocabMastered(state, vid);
    const known = isVocabUnderstood(state, vid, forceTranslated);
    let replacement: string;
    if (mastered && !forceTranslated) {
      // Mastered: remove parenthetical meaning!
      replacement = `<mark class="jp-inline-mastered" title="✓ Hafal (${v.romaji}: ${v.meaning})">${v.jp}</mark>`;
    } else if (known) {
      replacement = `<mark class="jp-inline-known">${v.jp} <small>(${v.romaji} — ${v.meaning})</small></mark>`;
    } else {
      replacement = `<mark class="jp-inline-unknown">${v.jp}</mark>`;
    }
    html = html.replace(v.jp, replacement);
  }
  return html;
}
