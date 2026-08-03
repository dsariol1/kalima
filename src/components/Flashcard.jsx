import { useRef, useState } from 'react';
import { Keyboard, Share2 } from 'lucide-react';
import { checkAnswer } from '../utils/answerCheck.js';
import ArabicKeyboard from './ArabicKeyboard.jsx';
import { useT, useLang } from '../i18n/i18n.jsx';
import { meaning, exampleText, rootMeaningText } from '../i18n/content.js';
import { C, card as cardStyle, primaryBtn, linkBtn, inputStyle, pill, FONT, SPACE } from '../theme.js';
import { ROOT_KEYS } from '../data/rootFamilies.js';
import { vocabImageUrl } from '../utils/vocabImage.js';

// Der Wurzel-Explorer-Prototyp kennt bisher nur die Wurzeln aus
// rootFamilies.js. Der Einstiegslink erscheint deshalb nur für Karten mit
// genau einer davon.
const ROOT_EXPLORER_DEMO_ROOTS = new Set(ROOT_KEYS);

// Nur die Farbe ist statisch; die Labels kommen aus den i18n-Dicts.
const BADGE_COLOR = { recognition: C.primary, production: C.gold };
const VERDICT_COLOR = { correct: C.success, wrong: C.danger };

function ArabicWord({ card, harakat }) {
  return (
    <div dir="rtl" lang="ar" style={{ fontFamily: 'Amiri, serif', fontSize: FONT.arXl, lineHeight: 1.5, paddingTop: 6 }}>
      {harakat ? card.ar : card.bare}
    </div>
  );
}

// Bebilderung der Bedeutung. WANN das gerendert werden darf, entscheidet der
// Aufrufer, nicht diese Komponente — beim Erkennen (Arabisch -> Bedeutung)
// wäre das Bild vor dem Aufdecken die Antwort und würde den Abruf aushebeln,
// beim Produzieren (Bedeutung -> Arabisch) ist es dagegen nur eine Umschrift
// der Frage und darf sofort stehen. Siehe die beiden Karten-Komponenten.
function VocabImage({ card, show }) {
  const lang = useLang();
  const src = show ? vocabImageUrl(card) : null;
  if (!src) return null;
  return (
    <div style={{
      // Feste Proportion: die Karte darf beim Aufdecken nicht springen, auch
      // nicht in der Zehntelsekunde bevor das Bild dekodiert ist.
      aspectRatio: '4 / 3', maxWidth: 260, margin: `0 auto ${SPACE.md}`,
      borderRadius: 12, overflow: 'hidden', backgroundColor: C.surfaceMuted,
    }}>
      <img
        src={src}
        alt={meaning(card, lang)}
        loading="lazy"
        decoding="async"
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
    </div>
  );
}

function RootFamily({ card, family, onExploreRoot }) {
  const { t } = useT();
  const lang = useLang();
  if (!card.root) return null;
  const rootKey = card.root.join('');
  const canExplore = onExploreRoot && ROOT_EXPLORER_DEMO_ROOTS.has(rootKey);
  return (
    <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 12 }}>
      <div dir="rtl" lang="ar" style={{ fontFamily: 'Amiri, serif', fontSize: FONT.arMd, letterSpacing: 3, marginBottom: 2 }}>
        {card.root.join(' ')}
      </div>
      <div style={{ fontSize: FONT.sm, color: C.textSoft, marginBottom: SPACE.sm }}>
        {t('flashcard.rootLabel')} · {rootMeaningText(card, lang)}
      </div>
      {canExplore && (
        <button
          onClick={() => onExploreRoot(rootKey, card.ar)}
          style={{ ...linkBtn, margin: '0 auto 10px', justifyContent: 'center' }}
        >
          <Share2 size={13} /> {t('flashcard.exploreFamily')}
        </button>
      )}
      {family.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
          {family.map((f) => (
            <span
              key={f.id}
              style={{
                border: `1px solid ${C.border}`, borderRadius: 999, padding: '4px 12px',
                backgroundColor: C.bg, fontSize: FONT.sm,
                display: 'inline-flex', gap: 6, alignItems: 'center',
              }}
            >
              <span dir="rtl" lang="ar" style={{ fontFamily: 'Amiri, serif', fontSize: FONT.arXs }}>{f.ar}</span>
              <span style={{ color: C.textSoft }}>— {meaning(f, lang)}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function Example({ card }) {
  const lang = useLang();
  if (!card.example) return null;
  return (
    <div style={{ borderTop: `1px solid ${C.border}`, marginTop: 14, paddingTop: 12 }}>
      <div dir="rtl" lang="ar" style={{ fontFamily: 'Amiri, serif', fontSize: FONT.arSm, marginBottom: SPACE.xs }}>{card.example.ar}</div>
      <div style={{ fontSize: FONT.sm, color: C.textSoft, fontStyle: 'italic' }}>„{exampleText(card.example, lang)}"</div>
    </div>
  );
}

// The German -> Arabic prompt: type the word in Arabic script, check it,
// then self-grade. `onReveal` flips the parent into its grade-buttons state;
// the typed verdict is a hint, the grade stays the learner's call (FSRS is
// self-graded throughout the app).
function ProductionCard({ card, harakat, images, revealed, onReveal, family, showKeyboard, onToggleKeyboard, onExploreRoot }) {
  const { t } = useT();
  const lang = useLang();
  const [input, setInput] = useState('');
  const [correct, setCorrect] = useState(false);
  const inputRef = useRef(null);

  // Splices a char in at the current cursor position (not just appended),
  // then restores focus + cursor so repeated on-screen key taps feel like
  // typing rather than resetting to the end each time.
  const spliceAtCursor = (before, after) => {
    const el = inputRef.current;
    const start = el?.selectionStart ?? input.length;
    const end = el?.selectionEnd ?? input.length;
    const next = before(input, start, end);
    setInput(next);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      el.setSelectionRange(after(start), after(start));
    });
  };

  const insertAtCursor = (ch) => {
    spliceAtCursor(
      (val, start, end) => val.slice(0, start) + ch + val.slice(end),
      (start) => start + ch.length,
    );
  };

  const backspaceAtCursor = () => {
    spliceAtCursor(
      (val, start, end) => (start === end ? val.slice(0, Math.max(0, start - 1)) + val.slice(end) : val.slice(0, start) + val.slice(end)),
      (start, end) => (start === end ? Math.max(0, start - 1) : start),
    );
  };

  const submit = () => {
    setCorrect(checkAnswer(input, card));
    onReveal();
  };

  if (!revealed) {
    // Column layout so each control sits on its own row: prompt, input,
    // keyboard toggle, (keyboard), then the check button underneath.
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        {/* Darf hier vor dem Aufdecken stehen: gesucht ist das arabische Wort,
            das Bild zeigt nur die schon sichtbare Bedeutung. */}
        <VocabImage card={card} show={images} />
        <div style={{ fontFamily: 'Fraunces, serif', fontSize: FONT.xl, marginBottom: SPACE.xs }}>{meaning(card, lang)}</div>
        <input
          ref={inputRef}
          autoFocus
          dir="rtl"
          lang="ar"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') submit(); }}
          placeholder={t('flashcard.inputPlaceholder')}
          style={{
            ...inputStyle, textAlign: 'center', marginTop: 0,
            fontFamily: 'Amiri, serif', fontSize: FONT.arMd, padding: '10px 12px',
          }}
        />
        <button type="button" onClick={onToggleKeyboard} style={linkBtn}>
          <Keyboard size={14} /> {showKeyboard ? t('flashcard.hideKeyboard') : t('flashcard.showKeyboard')}
        </button>
        {showKeyboard && (
          <div style={{ width: '100%' }}>
            <ArabicKeyboard onKey={insertAtCursor} onBackspace={backspaceAtCursor} />
          </div>
        )}
        <button onClick={submit} style={primaryBtn}>
          {input.trim() ? t('flashcard.checkAnswer') : t('flashcard.dontKnow')}
        </button>
      </div>
    );
  }

  const verdict = input.trim() ? (correct ? 'correct' : 'wrong') : null;
  return (
    <div className="fade-in">
      <VocabImage card={card} show={images} />
      <div style={{ fontFamily: 'Fraunces, serif', fontSize: FONT.xl, marginBottom: SPACE.md }}>{meaning(card, lang)}</div>
      {verdict && (
        <div style={{ fontSize: FONT.base, fontWeight: 600, color: VERDICT_COLOR[verdict], marginBottom: SPACE.md }}>
          {t(`flashcard.${verdict}`)}
          {!correct && <span style={{ fontWeight: 400, color: C.textSoft }}> · „{input.trim()}"</span>}
        </div>
      )}
      <ArabicWord card={card} harakat={harakat} />
      <div style={{ marginTop: 14 }}>
        <RootFamily card={card} family={family} onExploreRoot={onExploreRoot} />
        <Example card={card} />
      </div>
    </div>
  );
}

// The Arabic -> German prompt: see the word, recall the meaning, self-grade.
function RecognitionCard({ card, harakat, images, revealed, onReveal, family, onExploreRoot }) {
  const { t } = useT();
  const lang = useLang();
  return (
    <>
      <ArabicWord card={card} harakat={harakat} />
      {!revealed ? (
        <button onClick={onReveal} style={{ ...primaryBtn, marginTop: 16 }}>{t('flashcard.showMeaning')}</button>
      ) : (
        <div className="fade-in" style={{ marginTop: 16 }}>
          {/* Bewusst erst hier: vor dem Aufdecken wäre das Bild die Antwort. */}
          <VocabImage card={card} show={images} />
          <div style={{ fontFamily: 'Fraunces, serif', fontSize: FONT.xl, marginBottom: SPACE.md }}>{meaning(card, lang)}</div>
          <RootFamily card={card} family={family} onExploreRoot={onExploreRoot} />
          <Example card={card} />
        </div>
      )}
    </>
  );
}

// One vocabulary card, direction-aware. See the two card components above.
export default function Flashcard({ card, direction, harakat, images, revealed, onReveal, family, showKeyboard, onToggleKeyboard, onExploreRoot }) {
  const { t } = useT();
  const badgeColor = BADGE_COLOR[direction];
  const badgeLabel = direction === 'production' ? t('flashcard.badgeProduction') : t('flashcard.badgeRecognition');
  const Card = direction === 'production' ? ProductionCard : RecognitionCard;

  return (
    <div
      className="card-enter"
      style={{
        ...cardStyle,
        padding: '2rem 1.5rem',
        textAlign: 'center',
        marginBottom: '1.25rem',
      }}
    >
      {badgeColor && (
        <div style={{ ...pill(badgeColor), display: 'inline-block', marginBottom: 22 }}>
          {badgeLabel}
        </div>
      )}
      <Card
        card={card} harakat={harakat} images={images} revealed={revealed} onReveal={onReveal} family={family}
        showKeyboard={showKeyboard} onToggleKeyboard={onToggleKeyboard} onExploreRoot={onExploreRoot}
      />
    </div>
  );
}
