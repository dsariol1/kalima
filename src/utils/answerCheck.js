// Checks a typed production answer against a vocab entry. Only the Arabic
// script counts — no transliteration fallback, so learners build the actual
// skill of writing the word, not a romanized shortcut. Pure + framework-free
// — same spirit as interval.js.

// Harakat (U+064B–U+0652), superscript alef (U+0670) and tatweel (U+0640).
const ARABIC_MARKS = /[ً-ْٰـ]/g;

// Reduce Arabic to a bare, space-free form so an answer typed with or without
// harakat matches the stored `bare`/`ar`.
function normArabic(s) {
  return s.replace(ARABIC_MARKS, '').replace(/\s+/g, '');
}

// Some entries list several forms in one field, e.g. "لِـ / لَـ" or
// "أَنا / ـي، ـنِي". Each form on its own is a correct answer, and so is the
// whole field as stored.
const VARIANT_SEP = /[/;,،]/;

function variants(s) {
  const whole = normArabic(s || '');
  const parts = (s || '').split(VARIANT_SEP).map(normArabic).filter(Boolean);
  return [whole, ...parts];
}

export function checkAnswer(input, card) {
  const ar = normArabic((input || '').trim());
  if (!ar) return false;
  return variants(card.bare).includes(ar) || variants(card.ar).includes(ar);
}
