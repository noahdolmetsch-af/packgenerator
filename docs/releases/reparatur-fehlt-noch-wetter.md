# Reparatur: «Fehlt noch» nennt das Wetter, bis es echt ist

PR folgt · 22.12.2026 · Auftrag: Koordinator, Noahs Regel «Reparatur von main geht vor»

## Was ist neu
- Auf Planen nennt «Fehlt noch» das Wetter weiter, solange es nur die Schätzung nach dem Monat ist. Eine Vorhersage oder deine eigene Wahl nimmt es von der Liste.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend: ja (die Zeile sagt wieder, was noch fehlt); überladen: nein; schlechter: nein.
- `einetour.spec.js` bleibt unverändert; dazu ein Einheitstest in `tests/tourstep.test.js`.

## Entscheide (eigene Datei `docs/decisions/reparatur-fehlt-noch-wetter.md`)
- 22.12.2026: Monatsschätzung gilt nicht als gesetztes Wetter.

## Stand im Plan (roadmap.md / vorhaben.md)
- Klicktest Tour-Reise 3.5, zweite Reparatur.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Neue Velotour anlegen, nichts wählen: Planen zeigt «Fehlt noch: Wetter und Strecke».
2. Ein Wetter von Hand wählen: «Wetter» verschwindet aus der Zeile.
