# Zweimal dasselbe Teil auf der Liste: mit einem Tipp zusammenführen

PR folgt · 22.12.2026 · Auftrag: Noah «einverstanden mit allem 1-5» 21.12.2026 und «a» auf die Karte «Doppeltes zusammenführen» 22.12.2026 (Klicktest 3.3, Thread «Ganze Tour-Reise live durchklicken»)

## Was ist neu
- Packseite (Planen): Stehen zwei verschiedene Teile mit demselben Namen auf der Liste einer Tour (zum Beispiel «Reflexweste» zweimal), erscheint unter «Start mit» eine Zeile «n Teile doppelt auf der Liste: …» mit «Zusammenführen» (`src/lib/pack/doppelt.js`).
- Das gepackte Teil bleibt, sonst das erste; das andere verlässt nur diese Liste (nie dein Material), mit Rückgängig.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend: ja; überladen: nein, die Zeile erscheint nur bei Doppeltem; schlechter: nein.
- Gleich = gleicher Name (Gross-/Kleinschreibung und Leerzeichen egal); ein Teil, das zweimal als Eintrag steht, kommt nicht vor. Die Menge ist die grösste der beiden, gepackt, wenn eines gepackt war.
- Das zusammengeführte Teil zählt nicht als «weggelassen» (der Rückblick fragt nicht danach).

## Entscheide (eigene Datei `docs/decisions/klicktest-paket6a.md`)
- 22.12.2026: Zeile mit Tipp (Noah «a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Klicktest Tour-Reise: Paket 4, 3.3 (zweiter Teil).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Tour mit doppelten Teilen öffnen (Planen): die Zeile unter «Start mit».
2. «Zusammenführen» tippen, Liste prüfen, «Rückgängig».
