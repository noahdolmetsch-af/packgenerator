# Mein Tag: der Test greift den Eintrag erst, wenn er still steht

PR #2017 · 03.12.2026 · Auftrag: Meldungen des Bündlers (mein-tag.spec.js:155 rot auf PR 2003 und PR 2005, im Wiederholen grün)

## Was ist neu
- Nichts Sichtbares geändert, nur der Test `tests/e2e/mein-tag.spec.js` («drag an own entry to another time, to another day, stretch it, Undo»).
- Ursache: Nach dem Zurücknehmen (Undo) steht der Text «12:00–12:45» schon wieder da, der Eintrag bewegt sich aber noch einen Moment. Der Test las die Lage des Griffs `data-size` sofort; die Maus ging neben dem Griff nach unten, nichts wurde gezogen, und «12:00–13:15» kam nie (es blieb «12:00–12:45»). Lokal nachgestellt: 1 von 18 Läufen rot bei voller CPU-Last.
- Behebung: Vor jedem Ziehen wartet der Test, bis die Box des Griffs drei Bilder lang still steht (`requestAnimationFrame`, keine feste Zeit). Dieselbe Anforderung, keine längere Frist.
- Lokal: bei voller CPU-Last (6 Worker plus 4 Dauerläufer) 30 von 30 grün.
- `docs/wackelliste.md`: die Zeile «beobachten» für `mein-tag.spec.js:155` wird «stabil» mit dieser PR-Nummer.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Die Wartefunktion steht im Test selbst (nur dort gebraucht), nicht in einer gemeinsamen Datei.
- Keine Entscheidungsdatei und kein Neuigkeiten-Eintrag: keine neue Regel, keine App-Änderung.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
