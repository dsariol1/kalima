import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Headphones, Sparkles } from 'lucide-react';
import { TRANSLATION_VERSION, quranVerses } from '../data/quranVerses.js';
import { RATING, buildExercise, dayKey, isKnown, pickVerse, plainWord } from '../utils/verseExercise.js';
import { RECITER } from '../utils/verseAudio.js';
import { useT } from '../i18n/i18n.jsx';
import { C, card, backBtn, linkBtn, primaryBtn, optionBtn, FONT, SPACE } from '../theme.js';
import ProgressBar from './ProgressBar.jsx';
import VerseAudio from './VerseAudio.jsx';

// „Vers des Tages“: ein Vers in vier Schritten. Hören ohne Text, einzelne
// Wörter im Zusammenhang, der Sinn des ganzen Verses, dann Auflösung mit
// Hinweis und nochmaligem Hören. Ohne Scheduler; gespeichert wird nur, wann
// ein Vers dran war und wie viel davon verstanden wurde.

const STEPS = ['listen', 'words', 'sense', 'context'];
const AR = { fontFamily: 'Amiri, serif' };
const verseByRef = (ref) => quranVerses.find((v) => v.ref === ref);

// Deutscher Satz mit arabischen Einschüben: Arabisch in Amiri und von rechts
// nach links, sonst stünde „مَا … إِلَّا“ verkehrt herum.
const ARABIC_RUN = /([؀-ۿ](?:[؀-ۿ\s…]*[؀-ۿ])?)/;
function MixedText({ text }) {
  return text.split(ARABIC_RUN).map((part, i) => (i % 2
    ? <span key={i} dir="rtl" lang="ar" style={{ ...AR, fontSize: FONT.arSm, color: C.primary }}>{part}</span>
    : part));
}

// Der Vers Wort für Wort. Antippen zeigt die Bedeutung an dieser Stelle.
// asked: Index des gefragten Worts, seine Bedeutung bleibt verborgen.
// isMarked: hebt Wörter farbig hervor (gelernte Wörter am Schluss).
function VerseText({ verse, asked = null, isMarked }) {
  const { t } = useT();
  const [open, setOpen] = useState(null);
  const shown = open !== null && open !== asked ? verse.words[open] : null;
  return (
    <div style={{ marginBottom: SPACE.lg }}>
      <div dir="rtl" lang="ar" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 2 }}>
        {verse.words.map((w, i) => {
          const isAsked = i === asked;
          return (
            <button
              key={i}
              type="button"
              onClick={() => setOpen(open === i ? null : i)}
              disabled={isAsked}
              aria-pressed={isAsked ? undefined : open === i}
              aria-label={isAsked ? `${w.text}, ${t('verse.asked')}` : undefined}
              style={{
                ...AR, fontSize: FONT.arMd, lineHeight: 1.9, minHeight: 44, padding: '0 5px', borderRadius: 8,
                border: 'none', cursor: isAsked ? 'default' : 'pointer',
                backgroundColor: isAsked ? C.goldSoft : open === i ? C.primarySoft : 'transparent',
                color: isAsked ? C.gold : isMarked?.(w) ? C.primary : C.text,
              }}
            >
              {w.text}
            </button>
          );
        })}
      </div>
      {/* Feste Höhe, damit beim Antippen nichts springt. */}
      <div aria-live="polite" style={{ minHeight: 28, marginTop: SPACE.xs, textAlign: 'center', fontSize: FONT.sm, color: C.textSoft, lineHeight: '28px' }}>
        {shown ? (
          <span style={{ color: C.text }}>
            <span dir="rtl" lang="ar" style={{ ...AR, fontSize: FONT.arSm }}>{plainWord(shown.text)}</span> = {shown.de}
          </span>
        ) : t('verse.tapHint')}
      </div>
    </div>
  );
}

function Task({ children }) {
  return <p style={{ fontSize: FONT.base, lineHeight: 1.5, textAlign: 'center', margin: `0 0 ${SPACE.md}px` }}>{children}</p>;
}

function NextButton({ onClick, children, disabled }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{ ...primaryBtn, display: 'block', margin: '0 auto', minHeight: 44, opacity: disabled ? 0.5 : 1 }}>
      {children}
    </button>
  );
}

function Verdict({ correct, children }) {
  const { t } = useT();
  return (
    <div style={{ textAlign: 'center', marginBottom: SPACE.md }}>
      <div style={{ fontSize: FONT.base, fontWeight: 600, color: correct ? C.success : C.danger }}>
        {correct ? t('quiz.answerCorrect') : t('quiz.answerWrong')}
      </div>
      {children}
    </div>
  );
}

function ListenStep({ hearing, onNext }) {
  const { t } = useT();
  const [picked, setPicked] = useState([]);
  const [checked, setChecked] = useState(false);
  const count = hearing.filter((h) => h.hit).length;
  const hits = picked.filter((i) => hearing[i].hit).length;
  const toggle = (i) => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));
  return (
    <>
      <Task>{t('verse.listenTask', { count })}</Task>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: SPACE.sm, marginBottom: SPACE.lg }}>
        {hearing.map(({ word, hit }, i) => {
          const on = picked.includes(i);
          const status = !checked ? (on ? 'picked' : 'idle') : hit ? 'correct' : on ? 'wrong' : 'idle';
          return (
            <button
              key={i} type="button" onClick={() => toggle(i)} disabled={checked} aria-pressed={on} dir="rtl" lang="ar"
              style={{ ...optionBtn(status), ...AR, fontSize: FONT.arMd, lineHeight: 1.8, padding: '6px 8px', cursor: checked ? 'default' : 'pointer' }}
            >
              {plainWord(word.text)}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {checked && (
          <div style={{ fontSize: FONT.base, fontWeight: 600, textAlign: 'center', color: hits === count ? C.success : C.text, marginBottom: SPACE.md }}>
            {t('verse.listenResult', { hits, count })}
          </div>
        )}
      </div>
      {checked ? <NextButton onClick={onNext}>{t('verse.next')}</NextButton> : (
        <>
          <NextButton onClick={() => setChecked(true)} disabled={!picked.length}>{t('verse.check')}</NextButton>
          <button type="button" onClick={onNext} style={{ ...backBtn, display: 'flex', margin: `${SPACE.xs}px auto 0` }}>
            {t('verse.skipListen')}
          </button>
        </>
      )}
    </>
  );
}

function WordsStep({ verse, questions, progressMap, onNext }) {
  const { t } = useT();
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState(null);
  const { index, options, answer } = questions[n];
  const word = verse.words[index];
  const next = () => {
    if (n + 1 === questions.length) { onNext(); return; }
    setN(n + 1);
    setPicked(null);
  };
  return (
    <>
      <VerseText key={n} verse={verse} asked={index} />
      <Task>{t('verse.wordTask')}</Task>
      <div className="quiz-options-grid">
        {options.map((opt) => {
          const status = picked === null ? 'idle' : opt === answer ? 'correct' : opt === picked ? 'wrong' : 'idle';
          return (
            <button key={opt} type="button" onClick={() => setPicked(opt)} disabled={picked !== null} style={{ ...optionBtn(status), cursor: picked === null ? 'pointer' : 'default' }}>
              {opt}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {picked !== null && (
          <Verdict correct={picked === answer}>
            <div style={{ fontSize: FONT.base, marginTop: SPACE.xs }}>
              <span dir="rtl" lang="ar" style={{ ...AR, fontSize: FONT.arSm }}>{plainWord(word.text)}</span> = {answer}
            </div>
            {!isKnown(word, progressMap) && <div style={{ fontSize: FONT.sm, color: C.textSoft, marginTop: 2 }}>{t('verse.wordNew')}</div>}
          </Verdict>
        )}
      </div>
      {picked !== null && <NextButton onClick={next}>{t('verse.next')}</NextButton>}
    </>
  );
}

function SenseStep({ verse, senses, onNext }) {
  const { t } = useT();
  const [picked, setPicked] = useState(null);
  return (
    <>
      <VerseText verse={verse} />
      <Task>{t('verse.senseTask')}</Task>
      <div style={{ display: 'grid', gap: SPACE.sm, marginBottom: SPACE.lg }}>
        {senses.map((s) => {
          const status = !picked ? 'idle' : s === verse ? 'correct' : s === picked ? 'wrong' : 'idle';
          return (
            <button
              key={s.ref} type="button" onClick={() => setPicked(s)} disabled={!!picked}
              style={{ ...optionBtn(status), justifyContent: 'flex-start', textAlign: 'left', padding: '10px 14px', lineHeight: 1.5, cursor: picked ? 'default' : 'pointer' }}
            >
              {s.de}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">{picked && <Verdict correct={picked === verse} />}</div>
      {picked && <NextButton onClick={onNext}>{t('verse.next')}</NextButton>}
    </>
  );
}

// Auflösung: Vers mit gelernten Wörtern in Farbe, Bedeutung, Hinweis.
function Resolution({ verse, progressMap }) {
  const { t } = useT();
  const anyKnown = verse.words.some((w) => isKnown(w, progressMap));
  return (
    <>
      <VerseText verse={verse} isMarked={(w) => isKnown(w, progressMap)} />
      <p style={{ fontFamily: 'Fraunces Variable, serif', fontSize: FONT.lg, lineHeight: 1.45, textAlign: 'center', margin: `0 0 ${SPACE.lg}px` }}>
        {verse.de}
      </p>
      <p style={{ fontSize: FONT.base, lineHeight: 1.8, margin: `0 0 ${SPACE.lg}px`, padding: `${SPACE.md}px 14px`, borderRadius: 10, backgroundColor: C.surfaceMuted }}>
        <MixedText text={verse.note} />
      </p>
      <p style={{ fontSize: FONT.xs, lineHeight: 1.6, color: C.textSoft, textAlign: 'center', margin: `0 0 ${SPACE.lg}px` }}>
        {anyKnown && <>{t('verse.knownLegend')}<br /></>}
        {t('flashcard.verseRef', { ref: verse.ref })} · {t('flashcard.reciter', { name: RECITER })}<br />
        {t('verse.source', { version: TRANSLATION_VERSION })}
      </p>
    </>
  );
}

// Ein Durchgang. Mit key={ref} neu gemountet, Aufgaben entstehen einmal.
function Exercise({ verse, progressMap, onRate }) {
  const { t } = useT();
  const [step, setStep] = useState(0);
  const [tasks] = useState(() => buildExercise(verse, quranVerses, progressMap));
  const name = STEPS[step];
  const next = () => {
    setStep(step + 1);
    window.scrollTo(0, 0);
  };
  return (
    <>
      <ProgressBar pct={step / STEPS.length} />
      <div style={{ fontSize: FONT.xs, color: C.textSoft, textAlign: 'center', marginTop: SPACE.sm }}>
        {t('verse.step', { n: step + 1, total: STEPS.length, title: t(`verse.titles.${name}`) })}
      </div>
      {/* Bleibt über alle Schritte stehen: Der Vers ist jederzeit hörbar. */}
      <div style={{ textAlign: 'center', marginBottom: SPACE.lg }}><VerseAudio verseRef={verse.ref} /></div>
      {name === 'listen' && <ListenStep hearing={tasks.hearing} onNext={next} />}
      {name === 'words' && <WordsStep verse={verse} questions={tasks.questions} progressMap={progressMap} onNext={next} />}
      {name === 'sense' && <SenseStep verse={verse} senses={tasks.senses} onNext={next} />}
      {name === 'context' && (
        <>
          <Resolution verse={verse} progressMap={progressMap} />
          <Task>{t('verse.rateTask')}</Task>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: SPACE.sm }}>
            {Object.entries(RATING).map(([key, rating]) => (
              <button key={key} type="button" onClick={() => onRate(rating)} style={{ ...optionBtn('idle'), cursor: 'pointer' }}>
                {t(`verse.rating.${key}`)}
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
}

export default function VerseSession({ progressMap, log, pick, onPick, onDone, onExit }) {
  const { t, tn } = useT();
  // Der Vers bleibt den ganzen Tag derselbe, auch nach Neuladen. Ist er schon
  // geschafft, zeigt der Screen ihn aufgelöst, zum Nachlesen und Nachhören.
  const [verse, setVerse] = useState(() =>
    (pick?.day === dayKey() && verseByRef(pick.ref)) || pickVerse(quranVerses, log, progressMap));
  const done = !!log[verse.ref] && dayKey(new Date(log[verse.ref].at)) === dayKey();
  const today = dayKey();
  const saved = pick?.day === today && pick.ref === verse.ref;
  useEffect(() => {
    if (!saved) onPick({ day: today, ref: verse.ref });
  }, [saved, today, verse.ref, onPick]);

  const total = useMemo(() => quranVerses.filter((v) => log[v.ref]).length, [log]);

  const rate = (rating) => {
    onDone(verse.ref, { at: new Date().toISOString(), rating, times: (log[verse.ref]?.times ?? 0) + 1 });
    window.scrollTo(0, 0);
  };
  const another = () => {
    setVerse(pickVerse(quranVerses, log, progressMap, { preferRepeat: true }));
    window.scrollTo(0, 0);
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <button onClick={onExit} style={backBtn}>
          <ArrowLeft size={15} /> {t('common.start')}
        </button>
        <span style={{ fontSize: FONT.sm, color: C.textSoft, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <Headphones size={14} color={C.primary} /> {t('verse.label')}
        </span>
      </div>
      <div style={{ ...card, padding: '1.25rem' }}>
        {done ? (
          <>
            <div style={{ textAlign: 'center' }}>
              <Sparkles size={22} color={C.gold} style={{ marginBottom: SPACE.xs }} />
              <div style={{ fontFamily: 'Fraunces Variable, serif', fontSize: FONT.lg }}>{t('verse.done')}</div>
              <div style={{ fontSize: FONT.sm, color: C.textSoft, marginTop: 2 }}>{tn('verse.count', total)}</div>
              <div style={{ marginBottom: SPACE.lg }}><VerseAudio key={verse.ref} verseRef={verse.ref} /></div>
            </div>
            <Resolution verse={verse} progressMap={progressMap} />
            <NextButton onClick={onExit}>{t('quiz.toHome')}</NextButton>
            <button type="button" onClick={another} style={{ ...linkBtn, display: 'flex', margin: `${SPACE.xs}px auto 0` }}>
              {t('verse.another')}
            </button>
          </>
        ) : <Exercise key={verse.ref} verse={verse} progressMap={progressMap} onRate={rate} />}
      </div>
    </div>
  );
}
