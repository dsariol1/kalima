// Stellen in der Übersetzung: welcher Teil des deutschen Verses einem
// arabischen Wort entspricht.
//
// Schreibweise einer Stelle: wörtlicher Text aus der Übersetzung. „ … “ trennt
// Teile, die im Deutschen auseinanderstehen („flehen … um Hilfe“). „#2“ am Ende
// eines Teils meint dessen zweites Vorkommen; ohne Angabe gilt das erste.

const WORD_CHAR = /[\p{L}\p{M}\p{N}]/u;
const isWordChar = (ch) => !!ch && WORD_CHAR.test(ch);

const parse = (passage) => passage.split(' … ').map((part) => {
  const [, text, nth] = part.match(/^(.*?)(?:#(\d+))?$/);
  return { text, nth: nth ? Number(nth) : 1 };
});

// Alle Vorkommen als ganze Wörter: „ihr“ trifft nicht in „ihren“.
function occurrences(text, part) {
  const out = [];
  for (let i = text.indexOf(part); i >= 0; i = text.indexOf(part, i + 1)) {
    const end = i + part.length;
    const cutsStart = isWordChar(text[i - 1]) && isWordChar(part[0]);
    const cutsEnd = isWordChar(text[end]) && isWordChar(part.at(-1));
    if (!cutsStart && !cutsEnd) out.push([i, end]);
  }
  return out;
}

// Bereiche [Anfang, Ende) der Stelle, in der Reihenfolge ihrer Teile.
export const passageRanges = (text, passage) =>
  parse(passage).map((p) => occurrences(text, p.text)[p.nth - 1]).filter(Boolean);

// Beim Antippen richtig: die Stelle selbst und, wenn sie am Stück steht,
// derselbe Wortlaut an anderer Position.
export function acceptedRanges(text, passage) {
  const parts = parse(passage);
  return parts.length === 1 ? occurrences(text, parts[0].text) : passageRanges(text, passage);
}

// Wortlaut ohne Zählangaben, etwa zum Vergleichen und für Screenreader.
export const passageLabel = (passage) => parse(passage).map((p) => p.text).join(' … ');

const overlaps = ([a, b], ranges) => ranges.some(([from, to]) => a < to && b > from);

// Zerlegt die Übersetzung in Wörter samt Satzzeichen. Jedes Wort besteht aus
// Stücken { text, marked }, denn eine Stelle endet oft vor dem Satzzeichen.
// `gap` sagt, ob auch das Leerzeichen davor zur Markierung gehört.
export function translationWords(text, marks = []) {
  return [...text.matchAll(/\S+/g)].map((m) => {
    const start = m.index;
    const end = start + m[0].length;
    const cuts = [start, end, ...marks.flat().filter((c) => c > start && c < end)].sort((a, b) => a - b);
    const pieces = cuts.slice(1).map((to, i) => ({
      text: text.slice(cuts[i], to),
      marked: overlaps([cuts[i], to], marks),
    }));
    return { range: [start, end], pieces, gap: start > 0 && overlaps([start - 1, start], marks) };
  });
}

export const hitsRange = overlaps;

// Zu ähnlich, um gegeneinander abgefragt zu werden: gleicher Wortlaut oder ein
// gemeinsamer Wortstamm („Ungläubigen“ / „ungläubig“, „vergeben“ / „Vergebung“).
const STEM = 5;
const stems = (label) => label.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  .split(/[^\p{L}]+/u).filter((w) => w.length >= STEM).map((w) => w.slice(0, STEM));
const plain = (label) => label.toLowerCase();
export function similarLabels(a, b) {
  if (plain(a) === plain(b)) return true;
  const own = new Set(stems(a));
  return stems(b).some((s) => own.has(s));
}
