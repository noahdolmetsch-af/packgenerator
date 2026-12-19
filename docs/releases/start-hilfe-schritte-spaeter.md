# Reparatur: Start wieder unter der Grenze (Schritte der Hilfe-Suche laden später)

PR (Nummer folgt beim Öffnen) · 19.12.2026 · Auftrag: Bündler, der PR «Hören: Stöbern» (2502) war rot, weil der Start der App 5.00 MB JavaScript lud (Grenze 5.0 MB, `scripts/size-guard.mjs`); Noah «Hören hat Vorrang» (Thread «Hören mit mehr kostenlosen Inhalten ausbauen»)

## Was ist neu
- Die «So geht's»-Schritte aller Funktionen (`src/lib/know/howto.js`, etwa 74 KB) gehören nicht mehr zum Start. Die Suche lädt sie, sobald man zwei Buchstaben tippt (`loadHowto` in `src/lib/clear/help.js`); danach zählen sie für die Antworten auf ganze Fragen und für «Ähnliche Treffer» wie bisher.
- Der Start sinkt von 4.98 MB auf 4.90 MB (98 % statt 100 % der Grenze, lokal gemessen auf main).

## Was fällt weg oder rutscht tiefer
- nichts. In den ersten Augenblicken nach dem ersten Tippen findet eine ganze Frage eine Funktion nur über Titel, Text und Suchwörter; Bruchteile einer Sekunde später auch über ihre Schritte.

## Selbst entschieden
- Grenze nicht erhöht (Bündler, Regel «nicht still wachsen»); stattdessen eine Datei, die erst die Suche braucht, hinter `import()`.
- Die Unit-Tests der Hilfe-Suche laden die Schritte einmal vor allen Tests (`beforeAll(loadHowto)`); geprüft wird dasselbe wie vorher.
- Selbsterklärend, nichts überladen, nichts schlechter: nichts Sichtbares ändert sich.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine neuen.

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Oben in der Suche «Wo stelle ich das Backup-Passwort ein?» tippen: die Funktion «Backup mit Passwort» steht als Antwort da.
2. Ein einzelnes Wort wie «Kette» tippen: die Treffer erscheinen wie bisher.
