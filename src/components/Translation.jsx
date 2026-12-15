import { passageRanges, translationWords, hitsRange } from '../utils/passage.js';
import { TRANSLATION_VERSION } from '../data/quranTranslation.js';
import { useT } from '../i18n/i18n.jsx';
import { C, FONT, SPACE } from '../theme.js';

// Übersetzung eines ganzen Verses mit hervorgehobener Stelle. Der Text bleibt
// wörtlich und vollständig, Auszüge zeigt die App nirgends (Bedingung der
// Quelle, siehe data/quranTranslation.js).
//
// passage: Stelle, die hervorgehoben wird (Schreibweise: utils/passage.js).
// onPick:  macht jedes Wort antippbar und meldet seinen Bereich [Anfang, Ende).
// picked:  falsch angetippter Bereich, wird rot.

const markStyle = { backgroundColor: C.goldSoft, color: C.gold, fontWeight: 600 };
const wrongStyle = { backgroundColor: C.dangerSoft, color: C.danger };

const Pieces = ({ pieces }) => pieces.map((p, i) => (p.marked
  ? <mark key={i} style={markStyle}>{p.text}</mark>
  : <span key={i}>{p.text}</span>));

export default function Translation({ text, passage, onPick, picked, disabled, size = FONT.md, style }) {
  const words = translationWords(text, passage ? passageRanges(text, passage) : []);
  const box = { fontSize: size, lineHeight: 1.55, textAlign: 'center', margin: `0 0 ${SPACE.lg}px`, ...style };

  if (!onPick) {
    return (
      <p lang="de" style={{ ...box, fontFamily: 'Fraunces Variable, serif' }}>
        {words.map((w, i) => (
          <span key={i}>
            {i > 0 && (w.gap ? <mark style={markStyle}> </mark> : ' ')}
            <Pieces pieces={w.pieces} />
          </span>
        ))}
      </p>
    );
  }
  return (
    <div lang="de" style={{ ...box, display: 'flex', flexWrap: 'wrap', justifyContent: 'center' }}>
      {words.map((w, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onPick(w.range)}
          disabled={disabled}
          style={{
            fontFamily: 'Fraunces Variable, serif', fontSize: size, lineHeight: 1.4, minHeight: 36, padding: '4px 3px',
            border: 'none', borderRadius: 6, backgroundColor: 'transparent', color: C.text,
            cursor: disabled ? 'default' : 'pointer',
            ...(picked && hitsRange(w.range, [picked]) ? wrongStyle : null),
          }}
        >
          <Pieces pieces={w.pieces} />
        </button>
      ))}
    </div>
  );
}

export function TranslationSource() {
  const { t } = useT();
  return (
    <div style={{ fontSize: FONT.xs, color: C.textSoft, lineHeight: 1.5 }}>
      {t('flashcard.translationSource', { version: TRANSLATION_VERSION })}
    </div>
  );
}
