// Vers-Audio für Quran-Beispiele (example.ref = "Sure:Vers").
//
// Quelle: everyayah.com, Rezitation Mahmoud Khalil al-Husari (Murattal,
// 64 kbps, je Vers ca. 50–500 kB). Gespielt wird immer der ganze Vers, auch
// wenn die Karte nur einen Ausschnitt zeigt.
//
// Offline: Jeder einmal gehörte Vers landet im Cache-Storage (`kalima-audio-v1`)
// und spielt danach ohne Netz. Das ist ein Datei-Cache wie der des Service
// Workers, keine Lerndaten — die bleiben in Dexie (db.js).
//
// iOS spielt Audio nur direkt aus einem Klick heraus. Darum liegt die
// abspielbare Quelle schon bereit, bevor geklickt wird (prepareVerseAudio
// beim Aufdecken der Karte, nur aus dem Cache, ohne Netz).

const BASE = 'https://everyayah.com/data/Husary_64kbps/';
const CACHE = 'kalima-audio-v1';

export const RECITER = 'Mahmoud Khalil al-Husari';

const pad = (n) => String(n).padStart(3, '0');

export function verseAudioUrl(ref) {
  const [sura, aya] = ref.split(':').map(Number);
  return `${BASE}${pad(sura)}${pad(aya)}.mp3`;
}

const hasCache = () => typeof caches !== 'undefined';

// Blob-URL aus dem Cache, oder null wenn der Vers noch nie geladen wurde.
// Der Aufrufer gibt die URL mit URL.revokeObjectURL wieder frei.
export async function cachedVerseAudio(ref) {
  if (!hasCache()) return null;
  try {
    const hit = await (await caches.open(CACHE)).match(verseAudioUrl(ref));
    return hit ? URL.createObjectURL(await hit.blob()) : null;
  } catch {
    return null;
  }
}

// Legt den Vers im Hintergrund in den Cache, damit er beim nächsten Mal
// offline spielt. Fehler (offline, Speicher voll) sind egal.
export async function storeVerseAudio(ref) {
  if (!hasCache()) return;
  try {
    const url = verseAudioUrl(ref);
    const cache = await caches.open(CACHE);
    if (await cache.match(url)) return;
    const res = await fetch(url, { mode: 'cors' });
    if (res.ok) await cache.put(url, res);
  } catch {
    // nächster Versuch beim nächsten Abspielen
  }
}
