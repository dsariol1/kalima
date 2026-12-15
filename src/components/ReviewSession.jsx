import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { useReview } from '../hooks/useReview.js';
import { vocabForScope } from '../data/books.js';
import { RATINGS } from '../srs/scheduler.js';
import Flashcard from './Flashcard.jsx';
import GradeButtons from './GradeButtons.jsx';
import ProgressBar from './ProgressBar.jsx';
import { useT, useLang } from '../i18n/i18n.jsx';
import { C, card, backBtn, primaryBtn, FONT, SPACE } from '../theme.js';

const FIELD_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

// A running review session for one scope. Owns nothing about scheduling —
// that all lives in useReview / the scheduler wrapper.
export default function ReviewSession({ scope, scopeLabel, exitLabel, doneLabel, progressMap, customVocab, harakat, newPerSession, newToday, directions, onProgressChange, onExit, onExploreRoot, nextStep }) {
  const { t } = useT();
  const lang = useLang();
  const { current, direction, currentCard, revealed, reveal, grade, stats, remaining, total, done, limitReached, nextDue } = useReview({
    scope, progressMap, customVocab, onProgressChange, newPerSession, newToday, directions,
  });
  // Lives here (not in Flashcard, which remounts per card) so it stays open
  // across production cards within a session instead of resetting each time.
  const [showKeyboard, setShowKeyboard] = useState(false);

  // Root-family siblings for the current card, within the whole app's vocab.
  const scopeVocab = useMemo(() => vocabForScope({ bookId: scope.bookId }, customVocab), [scope.bookId, customVocab]);
  const family = useMemo(() => {
    if (!current || !current.root) return [];
    const key = current.root.join('');
    return scopeVocab.filter((v) => v.id !== current.id && v.root && v.root.join('') === key);
  }, [current, scopeVocab]);

  // Steht im Buch ein anderes Wort, das in der gewählten Anzeige gleich
  // aussieht? Dann braucht die Vorderseite Kontext (siehe RecognitionCard).
  // Beim Produzieren zählt stattdessen die deutsche Seite: „nicht“ steht in der
  // Übersetzung für لا, لَم, لَن und ما.
  const ambiguous = useMemo(() => {
    if (!current) return false;
    if (direction === 'production') {
      if (!current.passage) return false;
      const label = current.de.toLowerCase();
      return scopeVocab.some((v) => v.id !== current.id && v.passage && v.de.toLowerCase() === label);
    }
    const shown = (v) => (harakat ? v.ar : v.bare);
    return scopeVocab.some((v) => v.id !== current.id && shown(v) === shown(current));
  }, [current, direction, scopeVocab, harakat]);

  // Anki-Konvention: Leertaste deckt auf, 1/2 bewerten. Nur bei der
  // Erkennen-Richtung — bei Produzieren tippt man in ein fokussiertes
  // Eingabefeld, das Leerzeichen/Ziffern selbst braucht (Enter prüft dort
  // bereits die Antwort). FIELD_TAGS blendet die Shortcuts zusätzlich aus,
  // solange irgendein Eingabefeld fokussiert ist.
  useEffect(() => {
    if (!current) return;
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (FIELD_TAGS.has(document.activeElement?.tagName)) return;
      if (!revealed) {
        if (e.key === ' ' && direction === 'recognition') {
          e.preventDefault();
          reveal();
        }
        return;
      }
      if (e.key === '1') { e.preventDefault(); grade(RATINGS[0].grade); }
      else if (e.key === '2') { e.preventDefault(); grade(RATINGS[1].grade); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [current, direction, revealed, reveal, grade]);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: SPACE.lg }}>
        <button onClick={onExit} style={{ ...backBtn, flexShrink: 0 }}>
          <ArrowLeft size={15} /> {exitLabel || t('common.back')}
        </button>
        <span style={{
          fontSize: FONT.sm, color: C.textSoft, flex: 1, minWidth: 0, textAlign: 'right',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {scopeLabel}
        </span>
      </div>

      {!done && current ? (
        <>
          <ProgressBar pct={total > 0 ? (total - remaining) / total : 0} />
          <div style={{ fontSize: FONT.xs, color: C.textSoft, textAlign: 'center', marginTop: SPACE.sm, marginBottom: SPACE.lg }}>
            {t('review.remaining', { remaining, reviewed: stats.reviewed })}
          </div>
          <Flashcard
            key={`${current.id}:${direction}`}
            card={current} direction={direction} harakat={harakat} revealed={revealed} onReveal={reveal} family={family}
            showKeyboard={showKeyboard} onToggleKeyboard={() => setShowKeyboard((s) => !s)}
            onExploreRoot={onExploreRoot} ambiguous={ambiguous}
          />
          {revealed && <GradeButtons card={currentCard} onGrade={grade} />}
        </>
      ) : (
        <div style={{ ...card, padding: '2rem 1.5rem', textAlign: 'center' }}>
          <Sparkles size={22} color={C.gold} style={{ marginBottom: 10 }} />
          <div style={{ fontFamily: 'Fraunces Variable, serif', fontSize: FONT.lg, marginBottom: SPACE.sm }}>
            {stats.reviewed > 0 ? t('review.roundDone') : t('review.nothingToday')}
          </div>
          {stats.reviewed > 0 && (
            <div style={{ fontSize: FONT.base, color: C.textSoft }}>
              {t('review.practiced', { reviewed: stats.reviewed })}
              {stats.again > 0
                ? t('review.summaryKnown', { known: stats.reviewed - stats.again, again: stats.again })
                : t('review.summaryAll')}
              .
            </div>
          )}
          {(limitReached || stats.reviewed === 0) && (
            <div style={{ fontSize: FONT.base, color: C.textSoft, marginTop: SPACE.xs }}>
              {limitReached ? t('review.limitReached') : t('review.nothingDue')}
            </div>
          )}
          {nextDue && (
            <div style={{ fontSize: FONT.sm, color: C.textSoft, marginTop: SPACE.xs }}>
              {t('review.nextDue', { when: formatWhen(nextDue, lang, t) })}
            </div>
          )}
          {nextStep && (
            <button onClick={nextStep.onClick} style={{ ...primaryBtn, marginTop: 16, minHeight: 44 }}>
              {nextStep.label}
            </button>
          )}
          <button onClick={onExit} style={nextStep ? { ...backBtn, display: 'flex', margin: `${SPACE.sm}px auto 0` } : { ...primaryBtn, marginTop: 16 }}>
            {doneLabel || t('review.backToBook')}
          </button>
        </div>
      )}
    </div>
  );
}

// "14:32" today, "morgen 08:10" tomorrow, otherwise "Fr., 12.12., 08:10".
function formatWhen(date, lang, t) {
  const locale = lang === 'en' ? 'en-GB' : 'de-CH';
  const time = date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  const startOf = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOf(date) - startOf(new Date())) / 86_400_000);
  if (days <= 0) return time;
  if (days === 1) return `${t('review.tomorrow')} ${time}`;
  return date.toLocaleString(locale, { weekday: 'short', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
}
