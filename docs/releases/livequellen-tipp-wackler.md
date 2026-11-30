# Live-Karte: der Test tippt erst auf die Karte, wenn sie frei ist

PR #PRNR · 30.11.2026 · Auftrag: Meldung des Bündlers (livequellen.spec.js:111 rot auf PR 1942 und auf main)

## Was ist neu
- Nichts Sichtbares geändert, nur der Test `tests/e2e/livequellen.spec.js` (Eigener Ort per Tipp auf die Live-Karte).
- Ursache: Nach «Hinzufügen: auf die Karte tippen» sinkt das Fenster «Vor dir» auf «peek» (Höhen-Übergang 0,2 s). Der Test las das Attribut `data-live-sheet="peek"` und tippte sofort auf die Karte; der Tipp traf das noch absinkende Fenster (`elementFromPoint` ergab `.lvf-sheet`), das Fenster «Neuer Ort» ging nie auf. Lokal am Handy reproduziert, im Retry grün.
- Behebung: Der Test wartet, bis unter dem Tipp-Punkt wirklich die Karte liegt (`elementFromPoint(...).closest('.maplibregl-map')`), und tippt dann. Kein Warten auf Zeit, keine längere Frist.
- Lokal: Handy und Computer je 3 von 3 grün (vorher am Handy 1 von 1 rot).
- `docs/wackelliste.md`: neue Zeile, Stand «stabil».

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Der Zustand «Fenster unten» wird an der Karte unter dem Punkt gemessen, nicht an der Fensterhöhe, damit derselbe Test am Handy (Fenster unten) und am Computer (Fenster seitlich) gilt.
- Kein Neuigkeiten-Eintrag und keine Entscheidungsdatei: keine neue Regel.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
