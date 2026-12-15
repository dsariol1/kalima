import { useRef, useState } from 'react';
import { Keyboard, Share2 } from 'lucide-react';
import { checkAnswer } from '../utils/answerCheck.js';
import ArabicKeyboard from './ArabicKeyboard.jsx';
import { useT, useLang } from '../i18n/i18n.jsx';
import { meaning, exampleText, rootMeaningText, unitName } from '../i18n/content.js';
import { C, card as cardStyle, primaryBtn, linkBtn, inputStyle, pill, FONT, SPACE } from '../theme.js';
import { ROOT_KEYS } from '../data/rootKeys.js';
import { RECITER } from '../utils/verseAudio.js';
import ExampleSentence from './ExampleSentence.jsx';
import Translation, { TranslationSource } from './Translation.jsx';
import VerseAudio from './VerseAudio.jsx';

// Der Wurzel-Explorer-Prototyp kennt bisher nur die Wurzeln aus
// rootFamilies.js (Liste in rootKeys.js). Der Einstiegslink erscheint deshalb nur für Karten mit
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

function RootFamily({ card, family, onExploreRoot }) {
  const { t } = useT();
  const lang = useLang();
  if (!card.root) return null;
  const rootKey = card.root.join('');
  const canExplore = onExploreRoot && ROOT_EXPLORER_DEMO_ROOTS.has(rootKey);
  return (
    <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: SPACE.xl }}>
      <div dir="rtl" lang="ar" style={{ fontFamily: 'Amiri, serif', fontSize: FONT.arMd, letterSpacing: 3, marginBottom: SPACE.xs }}>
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

// Bedeutung der Karte. Quran-Wörter haben keine eigene: Dort steht die ganze
// Übersetzung des Beispielverses mit der Stelle, die dem Wort entspricht.
function Meaning({ card, style }) {
  const lang = useLang();
  if (card.passage) return <Translation text={card.example.translation} passage={card.passage} size={FONT.lg} style={style} />;
  return <div style={{ fontFamily: 'Fraunces Variable, serif', fontSize: FONT.xl, lineHeight: 1.3, ...style }}>{meaning(card, lang)}</div>;
}

// Vorderseite bei gleich geschriebenen Wörtern (ما „was“ / „nicht“): Der Satz
// zeigt, welches gemeint ist. Ohne Beispielsatz hilft der Kapitelname. Die
// Übersetzung des Satzes fehlt bewusst, sie würde die Lösung verraten.
function AmbiguousContext({ card }) {
  const { t } = useT();
  const lang = useLang();
  const hint = card.hint ?? (card.example ? null : unitName(card, lang));
  return (
    <div style={{ marginTop: SPACE.md }}>
      <div style={{ fontSize: FONT.sm, color: C.textSoft, lineHeight: 1.5, marginBottom: SPACE.sm }}>
        {t(card.example ? 'flashcard.ambiguousSentence' : 'flashcard.ambiguous')}
      </div>
      {card.example && <ExampleSentence card={card} />}
      {hint && <div style={{ fontSize: FONT.base, color: C.gold, lineHeight: 1.5 }}>{hint}</div>}
    </div>
  );
}

function Example({ card }) {
  const { t } = useT();
  const lang = useLang();
  if (!card.example) return null;
  const translation = exampleText(card.example, lang);
  return (
    <div style={{ borderTop: `1px solid ${C.border}`, marginTop: SPACE.xl, paddingTop: SPACE.xl }}>
      <ExampleSentence card={card} />
      {translation && (
        <div style={{ fontSize: FONT.sm, color: C.textSoft, fontStyle: 'italic', lineHeight: 1.5 }}>„{translation}"</div>
      )}
      {/* Quran-Beispiele tragen die Stelle (Sure:Vers); ihre Übersetzung steht schon oben (Meaning). */}
      {card.example.ref && (
        <div style={{ fontSize: FONT.xs, color: C.textSoft, lineHeight: 1.5 }}>
          {t('flashcard.verseRef', { ref: card.example.ref })} · {t('flashcard.reciter', { name: RECITER })}
        </div>
      )}
      {card.passage && <TranslationSource />}
      {card.example.ref && <VerseAudio verseRef={card.example.ref} />}
    </div>
  );
}

// The German -> Arabic prompt: type the word in Arabic script, check it,
// then self-grade. `onReveal` flips the parent into its grade-buttons state;
// the typed verdict is a hint, the grade stays the learner's call (FSRS is
// self-graded throughout the app).
function ProductionCard({ card, harakat, revealed, onReveal, family, showKeyboard, onToggleKeyboard, onExploreRoot, ambiguous }) {
  const { t } = useT();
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
        <Meaning card={card} style={{ marginBottom: SPACE.xs }} />
        {ambiguous && (
          <div>
            <div style={{ fontSize: FONT.sm, color: C.textSoft, lineHeight: 1.5 }}>{t('flashcard.ambiguousPassage')}</div>
            <ExampleSentence card={card} gap />
          </div>
        )}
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
      <Meaning card={card} style={{ marginBottom: SPACE.md }} />
      {verdict && (
        <div style={{ fontSize: FONT.base, fontWeight: 600, color: VERDICT_COLOR[verdict], marginBottom: SPACE.md }}>
          {t(`flashcard.${verdict}`)}
          {!correct && <span style={{ fontWeight: 400, color: C.textSoft }}> · „{input.trim()}"</span>}
        </div>
      )}
      <ArabicWord card={card} harakat={harakat} />
      <div style={{ marginTop: SPACE.xl }}>
        <RootFamily card={card} family={family} onExploreRoot={onExploreRoot} />
        <Example card={card} />
      </div>
    </div>
  );
}

// The Arabic -> German prompt: see the word, recall the meaning, self-grade.
function RecognitionCard({ card, harakat, revealed, onReveal, family, onExploreRoot, ambiguous }) {
  const { t } = useT();
  return (
    <>
      <ArabicWord card={card} harakat={harakat} />
      {!revealed ? (
        <>
          {ambiguous && <AmbiguousContext card={card} />}
          <button onClick={onReveal} style={{ ...primaryBtn, marginTop: SPACE.xl }}>{t('flashcard.showMeaning')}</button>
        </>
      ) : (
        <div className="fade-in" style={{ marginTop: SPACE.md }}>
          <Meaning card={card} style={{ marginBottom: SPACE.xl }} />
          <RootFamily card={card} family={family} onExploreRoot={onExploreRoot} />
          <Example card={card} />
        </div>
      )}
    </>
  );
}

// One vocabulary card, direction-aware. See the two card components above.
export default function Flashcard({ card, direction, harakat, revealed, onReveal, family, showKeyboard, onToggleKeyboard, onExploreRoot, ambiguous }) {
  const { t } = useT();
  const badgeColor = BADGE_COLOR[direction];
  const badgeLabel = direction === 'production' ? t('flashcard.badgeProduction') : t('flashcard.badgeRecognition');
  const Card = direction === 'production' ? ProductionCard : RecognitionCard;

  return (
    // Pro Karte neu gemountet (key in ReviewSession): angesagt wird nur, was
    // beim Aufdecken dazukommt, nicht die neue Karte selbst.
    <div
      className="card-enter"
      aria-live="polite"
      style={{
        ...cardStyle,
        padding: '2rem 1.5rem',
        textAlign: 'center',
        marginBottom: SPACE.lg,
        // Füllt den freien Platz der Review-Ansicht; Inhalt mittig.
        flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center',
      }}
    >
      {badgeColor && (
        <div style={{ ...pill(badgeColor), alignSelf: 'center', marginBottom: SPACE.xl }}>
          {badgeLabel}
        </div>
      )}
      <div>
        <Card
          card={card} harakat={harakat} revealed={revealed} onReveal={onReveal} family={family}
          showKeyboard={showKeyboard} onToggleKeyboard={onToggleKeyboard} onExploreRoot={onExploreRoot}
          ambiguous={ambiguous}
        />
      </div>
    </div>
  );
}
