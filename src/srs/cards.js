// Card-direction helpers. No ts-fsrs import here — scheduler.js stays the
// only module that knows the algorithm; this just knows the id/gating rules
// shared between the review queue and the book picker's due/fresh counts.

export const DIRECTIONS = ['recognition', 'production'];

export function cardId(vocabId, direction) {
  return `${vocabId}::${direction}`;
}

// Production is locked until the recognition card has been reviewed at
// least once — no point asking someone to produce a word they've never
// even recognized yet.
export function isUnlocked(direction, recognitionProgress) {
  if (direction === 'recognition') return true;
  return !!recognitionProgress && recognitionProgress.reps > 0;
}

// Which directions are being studied. "Nur Erkennen" (Settings) drops the
// production cards entirely — they are neither introduced nor shown as due,
// but their saved progress stays untouched, so switching back loses nothing.
const RECOGNITION_ONLY = ['recognition'];
export function activeDirections(recognitionOnly) {
  return recognitionOnly ? RECOGNITION_ONLY : DIRECTIONS;
}

// Due/fresh counts across the active directions for a list of vocab items — shared
// between the book list (whole-book totals) and a book's chapter rows
// (per-unit totals), so the gating rule above only has to be encoded once.
export function countDueFresh(items, progressMap, directions = DIRECTIONS, now = Date.now()) {
  let due = 0;
  let fresh = 0;
  // Fresh cards per direction — the daily new-card limit applies per direction.
  const freshBy = { recognition: 0, production: 0 };
  for (const v of items) {
    const recProgress = progressMap[cardId(v.id, 'recognition')];
    for (const direction of directions) {
      if (direction === 'production' && !isUnlocked('production', recProgress)) continue;
      const p = progressMap[cardId(v.id, direction)];
      if (!p) { fresh += 1; freshBy[direction] += 1; }
      else if (new Date(p.due).getTime() <= now) due += 1;
    }
  }
  return { due, fresh, freshBy };
}

// New cards a round would really introduce today: unseen cards per direction,
// capped by what is left of the daily limit (budget from App).
export function freshWithinBudget(counts, budget, directions) {
  return directions.reduce((sum, d) => sum + Math.min(counts.freshBy[d], budget[d] ?? 0), 0);
}

// Words whose recognition card has been answered at least once (same rule
// that unlocks the production card).
export function countStarted(items, progressMap) {
  return items.filter((v) => isUnlocked('production', progressMap[cardId(v.id, 'recognition')])).length;
}
