// Findet das Lernwort im Beispielsatz, damit es hervorgehoben werden kann.
//
// Die Quranverse stehen in uthmanischer Schreibung (ٱ, hochgestelltes Alif,
// Pausenzeichen), die Lernwörter in normaler Schreibung und oft in einer
// anderen Form (Lemma vs. Plural, Präfixe). Darum wird beides vereinfacht
// verglichen. Findet die Heuristik nichts sicher, bleibt der Satz ohne
// Hervorhebung – lieber keine Markierung als eine falsche.

const MARKS = /[ؐ-ًؚ-ٟۖ-ۭـ]/g;

// Ohne Harakat und Koranzeichen; Alif-, Hamza- und Ya-Varianten vereinheitlicht.
const base = (s) => s
  .replace(MARKS, '')
  .replace(/[ٱأإآءٰ]/g, 'ا')
  .replace(/ى/g, 'ي')
  .replace(/ة/g, 'ت')
  .replace(/ؤ/g, 'و')
  .replace(/ئ/g, 'ي');

// Konsonantengerüst: zusätzlich ohne Alif, weil der Quran lange Vokale oft
// nur als hochgestelltes Zeichen schreibt (مَٰلِك statt مالِك).
const skeleton = (s) => base(s).replace(/ا/g, '');

// "هُوَ / ـهُ" -> zwei Formen; ein Tatweel am Ende heisst Präfix, am Anfang Suffix.
function wordForms(ar) {
  return ar.split('/').map((f) => f.trim()).filter(Boolean).map((f) => {
    const clean = f.replace(/ـ/g, '');
    return { b: base(clean), k: skeleton(clean), prefix: f.endsWith('ـ'), suffix: f.startsWith('ـ') };
  }).filter((f) => f.b);
}

function matches(word, form) {
  const b = base(word);
  if (!b) return false;
  // Das Suffix ـه soll nicht in „Allah“ treffen.
  if (form.suffix) return b.endsWith(form.b) && !b.endsWith('لله');
  // Fragepartikel أَ: nur echtes Hamza-Alif, nicht der Artikel ٱل.
  if (form.b === 'ا') return word.replace(MARKS, '').startsWith('أ');
  // Einzelbuchstaben (و, ف, ب) hängen immer vorne am Wort.
  if (form.prefix || form.b.length === 1) return b.startsWith(form.b);
  // Kurze Wörter (ما, لا, لم) nur als ganzes Wort, höchstens mit و/ف davor.
  if (form.b.length <= 2) return b === form.b || b.replace(/^[وف]/, '') === form.b;
  if (b.includes(form.b)) return true;
  return form.k.length >= 3 && skeleton(word).includes(form.k);
}

// Zerlegt den Satz in Wörter und markiert die Treffer:
// [{ text: 'وَإِيَّاكَ', hit: true }, ...]
export function highlightWord(sentence, ar) {
  const forms = ar ? wordForms(ar) : [];
  return sentence.split(/\s+/).filter(Boolean).map((text) => ({
    text,
    hit: forms.some((f) => matches(text, f)),
  }));
}
