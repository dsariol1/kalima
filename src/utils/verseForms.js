// Schreibweisen des Lernworts, wie es im Beispielvers steht.
//
// Produzieren-Karten des Quran fragen nach der Stelle in der Übersetzung, also
// nach der Form im Vers: „Sag“ ist قُلْ, gelernt wird das Grundwort قالَ. Beides
// ist richtig. Der Vers steht in uthmanischer Schreibung, getippt wird in
// normaler: فِى -> في, ءَامَنُوا۟ -> آمنوا, ٱلزَّكَوٰةَ -> الزكاة.

const HARAKAT = /[ً-ٓ]/g;
const QURAN_SIGNS = /[ۖ-ۭـ]/g;
const LONG_A = 'ٰ'; // hochgestelltes Alif

// ى steht im Vers auch für Ya. Ein langes a ist es nur mit hochgestelltem Alif
// oder nach einem a ohne eigenes Zeichen: عَلَىٰ, عِيسَى, aber فِى, شَىْء.
const isLongA = (before, after) => after === LONG_A || (/[ًَ]/.test(before) && !after);

// Normale Schreibung ohne Harakat. `longA`: was für das hochgestellte Alif steht.
function plainSpelling(word, longA) {
  return word
    .replace(QURAN_SIGNS, '')
    // Alif mit Madda ist hier nur Dehnung (جَآءَ); das echte آ schreibt der Vers als ءَا.
    .replace(/آ/g, 'ا')
    .replace(/َٔ?(?=ا)/g, 'ء')
    .replace(/ٔ/g, 'أ')
    .replace(/وٰ(?=ة)/g, 'ا')
    .replace(/([ً-ْ]*)ى([ً-ٰٓ]?)/g, (_, before, after) => (isLongA(before, after) ? 'ى' : 'ي'))
    .replace(/ٰ/g, longA)
    .replace(HARAKAT, '')
    .replace(/ٱ/g, 'ا')
    .replace(/ءا/g, 'آ')
    .replace(/اليل$/, 'الليل');
}

// Vor- und Nachsilben sind eigene Karten. Ein Buchstabe, mit dem schon das
// Grundwort beginnt oder endet, gehört zum Wort (فَعَلَ, وَجْه).
const PREFIXES = ['و', 'ف', 'س', 'ب', 'ك', 'ل'];
const SUFFIXES = ['هما', 'كما', 'هم', 'هن', 'كم', 'كن', 'ها', 'نا', 'ه', 'ك'];
// Keine Nachsilbe: Nunation (حَسَنًا) und das „wir“ des Verbs (عَفَوْنَا).
const NO_SUFFIX = /[ً-ٍ]|ْنَا$/;
const MIN_STEM = 2;

function withoutPrefixes(form, lemma) {
  const out = [form];
  let rest = form;
  for (const p of PREFIXES) {
    const next = rest.slice(1);
    if (!rest.startsWith(p) || next.length < MIN_STEM) continue;
    if (lemma.startsWith(p) && !next.startsWith(p)) continue;
    // لِـ vor dem Artikel verschluckt dessen Alif: للمتقين -> المتقين.
    rest = p === 'ل' && next.startsWith('ل') ? `ا${next}` : next;
    out.push(rest);
  }
  if (rest.startsWith('ال') && !lemma.startsWith('ال')) out.push(rest.slice(2));
  return out;
}

function withoutSuffix(form, lemma) {
  const s = SUFFIXES.find((x) => form.endsWith(x) && form.length - x.length >= MIN_STEM);
  if (!s || lemma.endsWith(s)) return [];
  const stem = form.slice(0, -s.length);
  // رحمته ohne Nachsilbe schreibt sich رحمة: Das ist schon das Grundwort.
  if (lemma.endsWith('ة') && stem.endsWith(lemma.replace(/ة$/, 'ت'))) return [];
  // Das Hamza steht am Wortende ohne Träger: آبائك -> آباء.
  return [stem.replace(/ا[ئؤ]$/, 'اء')];
}

// Alle richtigen Schreibungen der Versform: das ganze Wort und das Wort ohne
// angehängte Vor- und Nachsilben. Leer, wenn die Karte selbst eine solche
// Silbe ist (لِـ in لِرَبِّكَ): Der Rest des Worts gehört dann nicht zur Antwort.
export function verseForms(card) {
  const { ar, at } = card.example ?? {};
  if (at === undefined || card.ar.includes('ـ') || card.bare.length === 1) return [];
  const word = ar.split(' ')[at];
  // Das lange a wird ausgeschrieben (العالمين), außer das Grundwort lässt es
  // selbst weg (رَحْمٰن). Ohne diese Regel wäre „Heuchler“ auch „Spendende“.
  const whole = plainSpelling(word, card.ar.includes(LONG_A) ? '' : 'ا');
  const forms = withoutPrefixes(whole, card.bare);
  const stems = NO_SUFFIX.test(word) ? [] : forms.flatMap((f) => withoutSuffix(f, card.bare));
  // Vor einer Nachsilbe wird ى zum Alif: ناداه.
  return [...forms, ...stems].map((f) => f.replace(/ى(?=.)/g, 'ا'));
}
