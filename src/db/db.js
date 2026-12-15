// IndexedDB persistence via Dexie. Replaces the Claude.ai-only window.storage
// used in the throwaway prototype. Dexie stores Date objects natively, so
// FSRS card due-dates round-trip without manual serialisation.

import Dexie from 'dexie';
import { cardId } from '../srs/cards.js';

export const db = new Dexie('FushaVocab');

db.version(1).stores({
  // FSRS card state per vocab id. Indexed by due + state + bookId for querying.
  progress: 'id, due, state, bookId',
  // Learner-added words (same shape as built-in vocab entries).
  customVocab: 'id, bookId, unit',
  // Append-only review history for stats.
  reviews: '++logId, vocabId, reviewedAt',
  // Small key/value store for preferences.
  settings: 'key',
});

db.version(2)
  .stores({
    // One row per (vocab, direction) card now. `id` is `${vocabId}::${direction}`.
    progress: 'id, vocabId, direction, due, state, bookId',
    customVocab: 'id, bookId, unit',
    reviews: '++logId, vocabId, reviewedAt',
    settings: 'key',
  })
  .upgrade(async (tx) => {
    // Pre-v2 rows are keyed by bare vocabId and are what recognition cards
    // used to be (the app only ever quizzed Arabic -> German). Re-key them
    // rather than lose the learner's progress.
    const rows = await tx.table('progress').toArray();
    for (const r of rows) {
      await tx.table('progress').delete(r.id);
      await tx.table('progress').put({
        ...r,
        id: cardId(r.id, 'recognition'),
        vocabId: r.id,
        direction: 'recognition',
      });
    }
  });

// v3: Cloud-Sync. `syncQueue` merkt sich schmutzige Zeilen (welche Tabelle +
// welcher Schlüssel), die noch zum Server hochmüssen — Schlüssel `syncKey` ist
// `${table}::${key}`, damit wiederholte Schreibungen derselben Zeile zu genau
// einem offenen Eintrag zusammenfallen (eine Karte 20× benoten = 1 Push). Auf
// `reviews` kommt ein `localId`-Index für idempotentes Insert-if-absent.
db.version(3).stores({
  reviews: '++logId, vocabId, reviewedAt, localId',
  syncQueue: '&syncKey, table',
});

// settings-Keys, die rein gerätelokal sind und NIE in die Cloud gehören:
// der Auth-Token, der Sync-Watermark und die Migrations-Flags.
function isLocalOnlySetting(key) {
  return key === 'pbAuth' || key === 'syncLastPull' || key.startsWith('migratedToAccount');
}

// Zeile als schmutzig markieren. Fire-and-forget (nicht awaitet) — gleiche
// Schreibweise wie die Datenschreibungen selbst, damit der Review-Hot-Path in
// useReview.js keine zusätzliche Latenz bekommt.
function syncEntry(table, key) {
  return { syncKey: `${table}::${key}`, table, key };
}

function enqueueSync(table, key) {
  db.syncQueue.put(syncEntry(table, key));
}

// --- progress ---
export async function loadProgress() {
  const rows = await db.progress.toArray();
  const map = {};
  for (const r of rows) map[r.id] = r;
  return map;
}

export async function saveProgress(vocabId, direction, bookId, card) {
  // Spread the FSRS card fields alongside our keys.
  const id = cardId(vocabId, direction);
  await db.progress.put({ id, vocabId, direction, bookId, ...card, clientUpdatedAt: new Date() });
  enqueueSync('progress', id);
}

// --- custom vocab ---
export async function loadCustomVocab() {
  return db.customVocab.toArray();
}

export async function addCustomVocab(entry) {
  await db.customVocab.put({ ...entry, clientUpdatedAt: new Date() });
  enqueueSync('customVocab', entry.id);
}

export async function addCustomVocabMany(entries) {
  const stamp = new Date();
  await db.customVocab.bulkPut(entries.map((e) => ({ ...e, clientUpdatedAt: stamp })));
  for (const e of entries) enqueueSync('customVocab', e.id);
}

// Hinweis: Löschungen werden (noch) nicht in die Cloud synchronisiert — das
// bräuchte Tombstones, was der last-write-wins-Scope bewusst ausklammert. Ein
// lokal gelöschtes Eigenwort kann daher beim nächsten Pull von einem anderen
// Gerät zurückkommen. Für den seltenen Löschfall akzeptiert.
export async function deleteCustomVocab(id) {
  await db.customVocab.delete(id);
  await db.progress.where('vocabId').equals(id).delete();
}

// --- reviews (stats) ---
export async function logReview(vocabId, direction, grade) {
  // localId ist die stabile, geräteübergreifende Identität dieser Log-Zeile
  // (logId ist nur lokaler Autoincrement) — macht das Hochladen idempotent.
  const localId = crypto.randomUUID();
  await db.reviews.add({ localId, vocabId, direction, grade, reviewedAt: new Date() });
  enqueueSync('reviews', localId);
}

export async function reviewsToday() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return db.reviews.where('reviewedAt').aboveOrEqual(start).count();
}

// Wie viele NEUE Karten heute schon eingeführt wurden, je Richtung — Basis
// für das Tageslimit. "Neu heute" = Karte hat heute ein Review, aber keines
// vor heute. Läuft einmal beim Start einer Runde (nicht im Review-Hot-Path)
// und stützt sich auf das Review-Log, zählt also nach einem Sync auch Karten
// mit, die heute auf einem anderen Gerät begonnen wurden.
export async function newCardsToday() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const counts = { recognition: 0, production: 0 };
  const today = await db.reviews.where('reviewedAt').aboveOrEqual(start).toArray();
  if (!today.length) return counts;
  const key = (r) => cardId(r.vocabId, r.direction || 'recognition');
  const todayKeys = new Set(today.map(key));
  const seenBefore = new Set();
  await db.reviews
    .where('vocabId').anyOf([...new Set(today.map((r) => r.vocabId))])
    .and((r) => r.reviewedAt < start)
    .each((r) => seenBefore.add(key(r)));
  for (const k of todayKeys) {
    if (seenBefore.has(k)) continue;
    const direction = k.slice(k.lastIndexOf('::') + 2);
    if (direction in counts) counts[direction] += 1;
  }
  return counts;
}

// Lerntage in Folge, rückwärts ab heute gezählt. Tagesgrenzen in LOKALER
// Zeit (nicht UTC/ISO — sonst bricht ein Abend-Review die Serie über die
// UTC-Mitternacht). Hat heute noch kein Review stattgefunden, zählt die
// Serie ab gestern weiter — sie reißt erst, wenn ein ganzer Tag fehlt.
export async function currentStreak() {
  // Index-only walk over reviewedAt keys — no row hydration.
  const keys = await db.reviews.orderBy('reviewedAt').keys();
  if (!keys.length) return 0;
  const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const days = new Set(keys.map((k) => dayKey(new Date(k))));
  const cursor = new Date();
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

// --- settings ---
export async function getSetting(key, fallback) {
  const row = await db.settings.get(key);
  return row ? row.value : fallback;
}

export async function setSetting(key, value) {
  await db.settings.put({ key, value, clientUpdatedAt: new Date() });
  if (!isLocalOnlySetting(key)) enqueueSync('settings', key);
}

// --- Vers des Tages ---
// Eine settings-Zeile je Vers („verse:39:53“ -> { at, rating, times }): So
// führen Import und Sync die Verse zweier Geräte zusammen, statt die ganze
// Liste zu überschreiben.
const VERSE_PREFIX = 'verse:';

export async function loadVerseLog() {
  const rows = await db.settings.where('key').startsWith(VERSE_PREFIX).toArray();
  return Object.fromEntries(rows.map((r) => [r.key.slice(VERSE_PREFIX.length), r.value]));
}

export function saveVerse(ref, entry) {
  return setSetting(VERSE_PREFIX + ref, entry);
}

// --- backup (export / import) ---
// JSON round-trips Date objects as ISO strings, so revive the date-typed
// fields on the way back in — the FSRS scheduler needs real Date objects.
function reviveDates(rows, keys) {
  for (const r of rows) {
    for (const k of keys) if (r[k]) r[k] = new Date(r[k]);
  }
  return rows;
}

// The full local state: learner words, per-card FSRS progress, review log,
// and settings. Returned raw; the caller serialises + downloads it.
export async function exportAll() {
  const [progress, customVocab, reviews, settings] = await Promise.all([
    db.progress.toArray(),
    db.customVocab.toArray(),
    db.reviews.toArray(),
    db.settings.toArray(),
  ]);
  // Never export device-only settings: `pbAuth` is a bearer token, and a
  // backup file must not log its holder into the account.
  return { progress, customVocab, reviews, settings: settings.filter((s) => !isLocalOnlySetting(s.key)) };
}

// Non-destructive restore: bulkPut upserts by primary key, so importing never
// deletes what's already there — it merges the backup in (re-importing the same
// file is idempotent). Returns how many rows were written per table.
export async function importAll(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Ungültige Sicherungsdatei.');
  }
  const progress = reviveDates(payload.progress || [], ['due', 'last_review', 'clientUpdatedAt']);
  const customVocab = reviveDates(payload.customVocab || [], ['clientUpdatedAt']);
  // Device-only keys (auth token, sync watermark, migration flags) are never
  // taken from a file — importing someone else's backup must not switch the
  // account or confuse the sync.
  const settings = reviveDates(
    (payload.settings || []).filter((s) => s && typeof s.key === 'string' && !isLocalOnlySetting(s.key)),
    ['clientUpdatedAt'],
  );
  // Reviews are keyed by their device-independent localId, not the local
  // autoincrement logId (which would overwrite unrelated rows). Old backups
  // without localId get one; rows already present are skipped.
  const knownReviews = await existingReviewLocalIds();
  const reviews = reviveDates(payload.reviews || [], ['reviewedAt', 'clientUpdatedAt'])
    .filter((r) => !r.localId || !knownReviews.has(r.localId))
    .map(({ logId: _logId, ...r }) => ({ ...r, localId: r.localId || crypto.randomUUID() }));
  if (![progress, customVocab, reviews, settings].some((a) => a.length)) {
    throw new Error('Sicherungsdatei enthält keine bekannten Daten.');
  }

  await db.transaction('rw', db.progress, db.customVocab, db.reviews, db.settings, async () => {
    if (customVocab.length) await db.customVocab.bulkPut(customVocab);
    if (progress.length) await db.progress.bulkPut(progress);
    if (reviews.length) await db.reviews.bulkAdd(reviews);
    if (settings.length) await db.settings.bulkPut(settings);
  });

  // Imported rows go to the cloud like any other local edit.
  await db.syncQueue.bulkPut([
    ...progress.map((r) => syncEntry('progress', r.id)),
    ...customVocab.map((r) => syncEntry('customVocab', r.id)),
    ...reviews.map((r) => syncEntry('reviews', r.localId)),
    ...settings.map((r) => syncEntry('settings', r.key)),
  ]);

  return {
    progress: progress.length,
    customVocab: customVocab.length,
    reviews: reviews.length,
    settings: settings.length,
  };
}

// --- Sync-Support ---
// Alle Dexie-Zugriffe des Sync-Layers laufen über diese Helfer, damit db/sync.js
// die Persistenz-Regel („nur db.js kennt Dexie") nicht bricht. Die Put-Funktionen
// hier schreiben ROH (ohne enqueueSync) — vom Server gezogene Zeilen dürfen nicht
// erneut zum Hochladen markiert werden, sonst entsteht eine Schleife.

export function readSyncQueue() {
  return db.syncQueue.toArray();
}

// Öffentliches, awaitbares Enqueue — von der Migration genutzt, die alle
// bestehenden lokalen Zeilen zum Hochladen markiert und danach synct.
export async function enqueueForSync(table, key) {
  await db.syncQueue.put(syncEntry(table, key));
}

// Number of local edits not yet pushed — shown before logout, because
// clearLocalData() below would discard them.
export function syncQueueSize() {
  return db.syncQueue.count();
}

// Wipes everything that belongs to the signed-in account, so the next
// account on this device neither sees it nor gets it migrated into its own
// cloud data. Only the display preferences (theme, language) stay, so the
// login screen keeps looking the same.
const DEVICE_PREFS = ['theme', 'lang'];
export async function clearLocalData() {
  await db.transaction('rw', [db.progress, db.customVocab, db.reviews, db.settings, db.syncQueue], async () => {
    await Promise.all([db.progress.clear(), db.customVocab.clear(), db.reviews.clear(), db.syncQueue.clear()]);
    await db.settings.where('key').noneOf(DEVICE_PREFS).delete();
  });
}

// Alt-Reviews (vor v3 angelegt) haben kein localId. Vor der Migration eines
// nachrüsten, damit auch die bisherige Lernhistorie in die Cloud kann.
export async function backfillReviewLocalIds() {
  const missing = await db.reviews.filter((r) => !r.localId).toArray();
  for (const r of missing) {
    await db.reviews.update(r.logId, { localId: crypto.randomUUID() });
  }
}

export async function removeSyncEntries(syncKeys) {
  if (syncKeys.length) await db.syncQueue.bulkDelete(syncKeys);
}

// Lokale Zeile nachschlagen (für Push + last-write-wins-Vergleich). reviews
// werden über den localId-Index gesucht (PK ist der lokale Autoincrement logId),
// alle anderen über ihren Primärschlüssel.
export function getSyncRow(table, key) {
  if (table === 'reviews') return db.reviews.where('localId').equals(key).first();
  return db.table(table).get(key);
}

// Roh-Upsert für gezogene progress/customVocab/settings-Zeilen (PK: id/id/key).
export async function bulkPutRaw(table, rows) {
  if (rows.length) await db.table(table).bulkPut(rows);
}

// reviews sind append-only: schon vorhandene localIds überspringen.
export async function existingReviewLocalIds() {
  const ids = await db.reviews.orderBy('localId').keys();
  return new Set(ids);
}

export async function bulkAddReviews(rows) {
  if (rows.length) await db.reviews.bulkAdd(rows);
}
