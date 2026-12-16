// Checks a typed production answer against a vocab entry. Only the Arabic
// script counts — no transliteration fallback, so learners build the actual
// skill of writing the word, not a romanized shortcut. Pure + framework-free
// — same spirit as interval.js.

import { verseForms } from './verseForms.js';

// Harakat (U+064B–U+0652), superscript alef (U+0670) and tatweel (U+0640).
const ARABIC_MARKS = /[ً-ْٰـ]/g;

// Reduce Arabic to a bare, space-free form so an answer typed with or without
// harakat matches the stored `bare`/`ar`.
function normArabic(s) {
  return s.replace(ARABIC_MARKS, '').replace(/\s+/g, '');
}

// A plain alif typed by the learner stands for any alif form (hamza, madda,
// wasla): phone keyboards and many writers leave the hamza off. A hamza the
// learner did type must be the right one, so إن still doesn't pass for أن.
const ALIF_FORMS = new Set(['ا', 'أ', 'إ', 'آ', 'ٱ']);

function sameWord(typed, target) {
  if (typed.length !== target.length) return false;
  for (let i = 0; i < typed.length; i++) {
    const a = typed[i];
    const b = target[i];
    if (a !== b && !(a === 'ا' && ALIF_FORMS.has(b))) return false;
  }
  return true;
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
  // The prompt of a Quran card asks for the form in the verse ("Sag" = قُلْ), so
  // that form counts as well as the dictionary form on the card (قالَ).
  return [...variants(card.bare), ...variants(card.ar), ...verseForms(card)].some((v) => sameWord(ar, v));
}
