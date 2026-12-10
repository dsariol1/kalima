// Book registry. Ties vocabulary files to book metadata and derives the
// book -> unit tree at runtime so adding a word never requires touching
// two places. Add a new textbook by importing its vocab array and adding
// one BOOK_META entry.

import { quranCore } from './vocab/quranCore.js';
import { abyBook1 } from './vocab/abyBook1.js';
import { quran80 } from './vocab/quran80.js';
import { quranTop500 } from './vocab/quranTop500.js';

// accent: CSS-Variable aus index.css (mit Dark-Variante), kein Hex-Wert.
export const BOOK_META = [
  {
    id: 'aby-1',
    title: 'العربية اليومية للمبتدئين',
    subtitle: 'مفردات حسب الموضوع',
    titleDe: 'Alltagsarabisch — Einsteiger',
    titleEn: 'Everyday Arabic — Beginner',
    descDe: 'Grundwortschatz für Anfänger, nach Themen geordnet.',
    descEn: 'Core vocabulary for beginners, organized by theme.',
    level: 'A1',
    accent: 'var(--book-aby)',
  },
  {
    id: 'quran-core',
    title: 'أساسيات القرآن',
    subtitle: 'الجذور الشائعة',
    titleDe: 'Quran-Kernwortschatz',
    titleEn: 'Quran Core Vocabulary',
    descDe: 'Häufige Wurzeln des Quran, in Wurzelfamilien gruppiert.',
    descEn: 'Common Quranic roots, grouped into root families.',
    level: 'A2',
    accent: 'var(--book-quran-core)',
  },
  {
    id: 'quran-80',
    title: '٨٠٪ من كلمات القرآن',
    subtitle: 'قوائم مصنّفة',
    titleDe: '80 % der Quran-Wörter',
    titleEn: '80% of Quran Words',
    descDe: 'Die häufigsten Wörter des Quran, nach Wortart geordnet.',
    descEn: 'The most frequent words of the Quran, organized by part of speech.',
    level: 'A2',
    accent: 'var(--book-quran-80)',
  },
  {
    id: 'quran-top500',
    title: 'أكثر ٥٠٠ كلمة في القرآن',
    subtitle: 'حسب التكرار',
    titleDe: 'Quran Top 500 — nach Häufigkeit',
    titleEn: 'Quran Top 500 — by frequency',
    descDe: 'Die 504 häufigsten Wörter des Quran in 8 Wochenkapiteln, mit Beispielvers.',
    descEn: 'The 504 most frequent words of the Quran in 8 weekly chapters, with an example verse.',
    level: 'A1',
    accent: 'var(--book-quran-top500)',
    // Lernplan: ein Kapitel pro Woche ab diesem Tag (lokales Datum).
    plan: { start: '2026-12-14' },
  },
  {
    id: 'roots',
    title: 'عائلات الجذور',
    subtitle: 'من الوُرزِ-إكسبلورر',
    titleDe: 'Wurzelfamilien',
    titleEn: 'Root Families',
    descDe: 'Wörter, die du im Wurzel-Explorer entdeckt und übernommen hast.',
    descEn: 'Words you discovered and saved in the Root Explorer.',
    level: '—',
    accent: 'var(--book-roots)',
  },
];

// All built-in vocabulary in one flat array.
export const BUILTIN_VOCAB = [...abyBook1, ...quranCore, ...quran80, ...quranTop500];

// Weekly learning plan (BOOK_META `plan`): chapter n belongs to week n,
// counted from plan.start. planWeek returns the 1-based week for `now`,
// 0 before the start, null for books without a plan.
const DAY_MS = 86_400_000;
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

export function planWeekStart(book, week) {
  const [y, m, d] = book.plan.start.split('-').map(Number);
  return new Date(y, m - 1, d + (week - 1) * 7);
}

export function planWeek(book, now = new Date()) {
  if (!book?.plan) return null;
  const days = Math.round((startOfDay(now) - planWeekStart(book, 1)) / DAY_MS);
  return days < 0 ? 0 : Math.floor(days / 7) + 1;
}

// Chapters whose name is exactly one of these belong at the very end of a
// book, unnumbered — cross-cutting grammar reference lists, not sequential
// thematic lessons. Matched on the whole (cleaned) name, not as a substring,
// so thematic chapters like "Demonstrativpronomen" or "Präpositionen (Ort)"
// stay numbered — only a chapter literally named "Pronomen" etc. trails.
const TRAILING_UNITS = ['pronomen', 'adverbien', 'adverb', 'präpositionen', 'präposition', 'praepositionen', 'praeposition'];

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const toArabicNumeral = (n) => String(n).replace(/\d/g, (d) => ARABIC_DIGITS[+d]);

// Strip a leading "<num> · " / "<num>. " display prefix (Arabic or Latin
// digits) so numbering is idempotent no matter what's stored in a unitDe.
const baseUnitName = (titleDe) => titleDe.replace(/^[\s\d٠-٩]+[.·-]\s*/, '').trim();

const isTrailingUnit = (name) => TRAILING_UNITS.includes(name.trim().toLowerCase());
// Fixed order among the trailing chapters: pronouns, adverbs, prepositions.
const trailingRank = (name) => {
  const n = name.trim().toLowerCase();
  if (n.startsWith('pron')) return 0;
  if (n.startsWith('adverb')) return 1;
  return 2;
};

// Numbered thematic chapters first (١، ٢، ٣ …), then the grammatical
// categories at the end without numbers. Sorting and trailing detection stay
// on the German `name` (always present, language-stable); the English display
// title (`titleEn`) is derived in parallel from `nameEn`.
function orderAndNumber(units) {
  const normal = units.filter((u) => !isTrailingUnit(u.name));
  const trailing = units
    .filter((u) => isTrailingUnit(u.name))
    .sort((a, b) => trailingRank(a.name) - trailingRank(b.name));
  return [
    ...normal.map((u, i) => ({
      ...u,
      titleDe: `${toArabicNumeral(i + 1)} · ${u.name}`,
      titleEn: `${toArabicNumeral(i + 1)} · ${u.nameEn}`,
    })),
    ...trailing.map((u) => ({ ...u, titleDe: u.name, titleEn: u.nameEn })),
  ];
}

// Build the book -> units -> [vocab] tree, merging built-in and custom vocab.
// customVocab is whatever the learner added (from Dexie), same shape. Chapter
// numbers are assigned here at render time (not stored), so they stay
// continuous when chapters are added or removed.
export function buildBookTree(customVocab = []) {
  const all = [...BUILTIN_VOCAB, ...customVocab];
  return BOOK_META.map((book) => {
    const items = all.filter((v) => v.bookId === book.id);
    const unitMap = new Map();
    for (const v of items) {
      if (!unitMap.has(v.unit)) {
        unitMap.set(v.unit, {
          id: v.unit,
          name: baseUnitName(v.unitDe || v.unit),
          // Englischer Anzeigename; fällt auf den deutschen zurück, wenn kein
          // unitEn gepflegt ist (z.B. Alt-Eigenwörter ohne Englisch).
          nameEn: baseUnitName(v.unitEn || v.unitDe || v.unit),
          items: [],
        });
      }
      unitMap.get(v.unit).items.push(v);
    }
    return { ...book, total: items.length, units: orderAndNumber([...unitMap.values()]) };
  });
}

// Flat lookup for a scope: whole book, or one unit within a book.
export function vocabForScope(scope, customVocab = []) {
  const all = [...BUILTIN_VOCAB, ...customVocab];
  if (scope.unitId) return all.filter((v) => v.bookId === scope.bookId && v.unit === scope.unitId);
  return all.filter((v) => v.bookId === scope.bookId);
}
