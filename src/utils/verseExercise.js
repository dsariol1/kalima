// Auswahl und Aufgaben für „Vers des Tages“. Reine Funktionen ohne
// Persistenz und ohne Scheduler; die Verse kommen als Parameter herein, damit
// die Startseite dieses Modul laden kann, ohne die Versdaten mitzuziehen.

import { cardId, isUnlocked } from '../srs/cards.js';
import { shuffle } from './shuffle.js';

export const RATING = { little: 0, some: 1, most: 2 };

const HEAR_COUNT = 3;
const MIN_QUESTIONS = 3;
const MAX_QUESTIONS = 4;
const REPEAT_AFTER_DAYS = 3;

export function dayKey(date = new Date()) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

// log: { [ref]: { at, rating, times } }, `at` als ISO-Text (übersteht Export/Import).
export function verseDoneToday(log, now = new Date()) {
  const today = dayKey(now);
  return Object.values(log).some((e) => dayKey(new Date(e.at)) === today);
}

// „Bekannt“ wie im Quiz: Erkennen-Karte mindestens einmal bewertet.
export function isKnown(word, progressMap) {
  return !!word.main && isUnlocked('production', progressMap[cardId(word.main, 'recognition')]);
}

const knownShare = (verse, progressMap) =>
  verse.words.filter((w) => isKnown(w, progressMap)).length / verse.words.length;

// Zufälliger neuer Vers unter denen, in denen schon am meisten bekannt ist:
// So gibt es in jedem Vers etwas, woran man ansetzen kann. `preferRepeat`
// (für „Noch ein Vers“) holt zuerst Verse zurück, die noch nicht saßen. Sind
// alle Verse durch, beginnt es mit den am schlechtesten verstandenen.
export function pickVerse(verses, log, progressMap, { preferRepeat = false, now = new Date() } = {}) {
  const byNeed = (a, b) => log[a.ref].rating - log[b.ref].rating || new Date(log[a.ref].at) - new Date(log[b.ref].at);
  const seen = verses.filter((v) => log[v.ref]).sort(byNeed);
  if (preferRepeat) {
    const limit = now.getTime() - REPEAT_AFTER_DAYS * 86_400_000;
    const due = seen.find((v) => log[v.ref].rating < RATING.most && new Date(log[v.ref].at).getTime() <= limit);
    if (due) return due;
  }
  const fresh = verses.filter((v) => !log[v.ref]);
  if (!fresh.length) return seen.find((v) => dayKey(new Date(log[v.ref].at)) !== dayKey(now)) ?? seen[0];
  const ranked = shuffle(fresh).sort((a, b) => knownShare(b, progressMap) - knownShare(a, progressMap));
  return shuffle(ranked.slice(0, Math.max(8, Math.ceil(fresh.length / 4))))[0];
}

const idSet = (...short) => new Set(short.map((s) => `qt500-${s}`));

// Verbindungswörter (von, wer, dass, außer …): nur abgefragt, wenn sie schon
// gelernt sind. Sie kommen im Lernplan zuerst und tragen den Satzbau.
const CONNECTORS = idSet(
  '006', '012', '013', '014', '016', '018', '019', '023', 'hadha', '025', '026', '027', '028', '029', '030',
  '035', '037', '038', '043', '046', '048', '058',
);
// Pronomen, Vor- und Nachsilben, „Allah“: stehen in fast jedem Vers und
// werden nicht abgefragt. Beim Antippen zeigen sie ihre Bedeutung trotzdem.
const FILLERS = idSet(
  '001', '002', '003', 'la', '004', '005', '007', '008', '009', '010', '011', '017', '020', '021', '022',
  '032', '033', '042', '044', '052', '054', '056', '075',
);

const isConnector = (w) => CONNECTORS.has(w.main);
const isContent = (w) => !isConnector(w) && !FILLERS.has(w.main);

// Bedeutungen, die sich zu nahe sind, um sie gegeneinander abzufragen
// („vergibt“ / „verzeiht“, „tut“ / „begeht“).
const NEAR = [
  /vergib|vergeb|verzeih/i, /erbarm|barmherz/i, /fürcht|hütet/i, /\b(tut|tun|getan|macht|tat|begeh\w*|tuenden)\b/i, /\bwege?\b/i,
  /gut|gerad|rechtschaff|recht verhalt|richtig|beste|treffend/i, /böse|misse|unrecht/i, /\bherrn?\b|schutzherr/i, /weiß|wiss|wusst|kennt|sieht|schau|kundig/i,
  /begreif|bedenk|nachsinn/i, /sag|wort|verkünd|tue kund/i, /lohn|vergolten/i, /aber|sondern/i, /täusch/i, /zeichen|verse/i,
  /erschaff|entstehen|schöpf/i, /dankbar/i, /gesandt/i, /mensch/i, /damit|auf dass/i, /hierauf|dann/i, /groß/i, /müh/i, /offen/i, /froh/i, /verloren/i, /diene/i, /leben/i, /herz/i,
  /nicht|kein/i, /wenn/i, /dass/i, /gewiss|wahrlich|sicherlich|bereits/i, /\bvon\b/i, /(^|\s)(in|auf|über|vor|zu)(\s|,|$)/i,
  /dies|jene|das ist/i,
];
const tooClose = (a, b) => a === b || NEAR.some((re) => re.test(a) && re.test(b));

// Haupteintrag plus verwandte Inhaltswörter: Was sich darin überschneidet,
// klingt ähnlich (ظُلْم / يَظْلِمُ) und taugt nicht als falsche Antwort.
const family = (w) => [w.main, ...w.rest].filter((id) => id && !FILLERS.has(id) && !CONNECTORS.has(id));
const related = (a, b) => {
  if (a.main && a.main === b.main) return true;
  const ids = new Set(family(a));
  return family(b).some((id) => ids.has(id));
};

// Wort ohne Pausenzeichen und Viertelzeichen, für Auswahlknöpfe.
export const plainWord = (text) => text.replace(/^۞ /, '').replace(/ [ۖ-ۭ]/g, '');

function uniqueWords(words) {
  const out = [];
  for (const w of words) {
    if (!out.some((o) => related(o, w) || plainWord(o.text) === plainWord(w.text))) out.push(w);
  }
  return out;
}

const take = (pool, count, accept) => {
  const out = [];
  for (const x of pool) {
    if (out.length >= count) break;
    if (accept(x, out)) out.push(x);
  }
  return out;
};

// Alle Aufgaben zu einem Vers, einmal beim Öffnen gebaut.
export function buildExercise(verse, verses, progressMap) {
  const knownFirst = (words) => {
    const mixed = shuffle(words);
    return [...mixed.filter((w) => isKnown(w, progressMap)), ...mixed.filter((w) => !isKnown(w, progressMap))];
  };
  const content = uniqueWords(knownFirst(verse.words.filter(isContent)));
  const others = verses.filter((v) => v !== verse).flatMap((v) => v.words);
  const elsewhere = others.filter(isContent);

  // 1. Hören: Welche Wörter kommen vor?
  const heard = content.slice(0, HEAR_COUNT);
  const notHeard = take(knownFirst(elsewhere), heard.length, (w, out) =>
    !verse.words.some((x) => related(x, w) || plainWord(x.text) === plainWord(w.text))
    && !out.some((x) => related(x, w) || plainWord(x.text) === plainWord(w.text)));
  const hearing = shuffle([...heard.map((w) => ({ word: w, hit: true })), ...notHeard.map((w) => ({ word: w, hit: false }))]);

  // 2. Wörter: zuerst gelernte Inhaltswörter, dann höchstens zwei gelernte
  // Verbindungswörter, zuletzt neue. Gefragt wird in der Reihenfolge des Verses.
  const knownContent = content.filter((w) => isKnown(w, progressMap));
  const connectors = uniqueWords(shuffle(verse.words.filter((w) => isConnector(w) && isKnown(w, progressMap)))).slice(0, 2);
  const fill = [...connectors, ...content.filter((w) => !isKnown(w, progressMap))];
  const asked = [...knownContent.slice(0, MAX_QUESTIONS), ...fill.slice(0, Math.max(0, MIN_QUESTIONS - knownContent.length))];
  const questions = asked
    .sort((a, b) => verse.words.indexOf(a) - verse.words.indexOf(b))
    .map((word) => {
      const pool = isContent(word) ? elsewhere : others.filter(isConnector);
      const fits = (w, out) => !related(w, word) && !tooClose(w.de, word.de) && !out.some((x) => tooClose(x.de, w.de));
      const same = take(shuffle(verse.words.filter(isContent(word) ? isContent : isConnector)), 1, fits);
      const rest = take(shuffle(pool), 3 - same.length, (w, out) => fits(w, [...same, ...out]));
      return { index: verse.words.indexOf(word), options: shuffle([word, ...same, ...rest]).map((w) => w.de), answer: word.de };
    });

  // 3. Sinn: Die falschen Antworten sind echte Bedeutungen anderer Verse, und
  // zwar solcher mit möglichst vielen gemeinsamen Wörtern. Erfundene Aussagen
  // über den Quran gibt es hier nicht.
  const own = new Set(verse.words.flatMap(family));
  const overlap = (v) => new Set(v.words.flatMap(family).filter((id) => own.has(id))).size;
  const nearest = shuffle(verses.filter((v) => v !== verse)).sort((a, b) => overlap(b) - overlap(a)).slice(0, 4);
  const senses = shuffle([verse, ...shuffle(nearest).slice(0, 2)]);

  return { hearing, questions, senses };
}
