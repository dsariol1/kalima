// Bildquelle einer Vokabel auflösen.
//
// Bewusst als eigenes Modul und nicht inline in Flashcard.jsx: das `image`-Feld
// der eingebauten Vokabeln ist nur die erste Quelle. Eigene Wörter (Add-Word /
// Bulk-Import) bekommen gerätespezifische IDs (`custom-<timestamp>`), können
// also nie eine mitgelieferte Datei referenzieren — für die ist später ein
// hochgeladener Blob aus Dexie vorgesehen. Dann ändert sich genau diese
// Funktion, nicht die Karten-Komponenten.
//
// Bilder liegen in public/img/vocab/ und werden dadurch als eigene Dateien
// ausgeliefert (nicht ins JS-Bundle gepackt) — zusammen mit loading="lazy"
// lädt der Browser nur, was auch wirklich angezeigt wird.

const BASE = '/img/vocab/';

// Gibt die Bild-URL zurück oder null, wenn die Vokabel kein Bild hat.
// Kein Bild ist der Normalfall, kein Fehler: Partikeln und Funktionswörter
// ("Nein", "Bitte sehr") lassen sich nicht sinnvoll bebildern. Aufrufer
// rendern in dem Fall nichts — kein Platzhalter, keine Lücke im Layout.
export function vocabImageUrl(card) {
  if (!card?.image) return null;
  return `${BASE}${card.image}`;
}
