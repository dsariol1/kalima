import { highlightWord } from '../utils/verseHighlight.js';
import { C, FONT, SPACE } from '../theme.js';

// Beispielsatz mit hervorgehobenem Lernwort. Quranverse tragen die Position
// des Worts (example.at), sonst sucht die Heuristik in verseHighlight.js.
// gap: statt des Worts eine Lücke, wenn es noch nicht verraten werden soll.
export default function ExampleSentence({ card, gap = false }) {
  const { ar, at } = card.example;
  const words = at === undefined
    ? highlightWord(ar, card.ar)
    : ar.split(' ').map((text, i) => ({ text, hit: i === at }));
  return (
    <div dir="rtl" lang="ar" style={{ fontFamily: 'Amiri, serif', fontSize: FONT.arMd, lineHeight: 2, marginBottom: SPACE.sm }}>
      {words.map((w, i) => (
        <span key={i}>
          {i > 0 && ' '}
          {w.hit ? <strong style={{ color: C.primary }}>{gap ? '＿＿＿' : w.text}</strong> : w.text}
        </span>
      ))}
    </div>
  );
}
