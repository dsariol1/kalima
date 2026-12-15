import { useEffect, useRef, useState } from 'react';
import { Volume2, Square } from 'lucide-react';
import { useT } from '../i18n/i18n.jsx';
import { C, linkBtn, SPACE } from '../theme.js';
import { verseAudioUrl, cachedVerseAudio, storeVerseAudio } from '../utils/verseAudio.js';

// Knopf „Vers anhören“, auf Karteikarten und in „Vers des Tages“. Spielt aus dem Cache, wenn der Vers
// schon einmal geladen wurde (offline), sonst direkt von der Quelle und legt
// ihn nebenbei in den Cache. Details in utils/verseAudio.js.
export default function VerseAudio({ verseRef }) {
  const { t } = useT();
  const audioRef = useRef(null);
  const [cachedSrc, setCachedSrc] = useState(null);
  const [state, setState] = useState('idle'); // idle | loading | playing | error

  // Quelle vorbereiten, solange die Karte offen ist: iOS erlaubt play() nur
  // synchron im Klick. Beim Schliessen Ton aus und Blob-URL freigeben.
  useEffect(() => {
    let alive = true;
    let blobUrl = null;
    cachedVerseAudio(verseRef).then((u) => {
      if (alive) { blobUrl = u; setCachedSrc(u); } else if (u) URL.revokeObjectURL(u);
    });
    return () => {
      alive = false;
      audioRef.current?.pause();
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [verseRef]);

  const toggle = () => {
    let a = audioRef.current;
    if (a && state === 'playing') { a.pause(); return; }
    if (!a) {
      a = new Audio(cachedSrc ?? verseAudioUrl(verseRef));
      a.onplaying = () => setState('playing');
      a.onpause = () => setState('idle');
      a.onended = () => setState('idle');
      a.onerror = () => setState('error');
      audioRef.current = a;
      if (!cachedSrc) storeVerseAudio(verseRef);
    }
    setState('loading');
    a.currentTime = 0;
    a.play().catch(() => setState('error'));
  };

  const label = {
    idle: t('flashcard.playVerse'),
    loading: t('flashcard.verseLoading'),
    playing: t('flashcard.stopVerse'),
    error: t('flashcard.verseUnavailable'),
  }[state];
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={state === 'error'}
      style={{
        ...linkBtn, margin: `${SPACE.md}px auto 0`, justifyContent: 'center',
        border: `1px solid ${C.border}`, borderRadius: 999, padding: '0 16px',
      }}
    >
      {state === 'playing' ? <Square size={14} /> : <Volume2 size={14} />} {label}
    </button>
  );
}
