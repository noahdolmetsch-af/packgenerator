# Computer-Breite: Auswerten › Wochenblick

PR folgt · 12.12.2026 · Auftrag: Noah «7 jetzt» (12.12.2026), Paket 4 «Computer-Breite» (Fund F12) von «App aus einem Guss», erster Ort

## Was ist neu
- **Wochenblick nutzt den breiten Bildschirm.** Ab 1200 px Breite (und mindestens 501 px Höhe) stehen die kurzen Karten zu zweit nebeneinander: «Meine Notiz und mein Ziel» neben «Beobachtungen der Woche», «Rhythmus und Vergleich» neben «Gewicht, Meditation und Touren», «Dein Tag und deine Woche» neben dem Zeitraum-Schalter, «Tagestotal» neben «Wochenpensum». Die Seite ist bei 1440×900 rund 380 px kürzer (4245 statt 4623 px).
- Breit bleiben die fünf Zahlen, «Alles, was du angelegt hast», der Wochenstreifen, der Haken-Verlauf und die leeren Zustände.
- Nur CSS in `src/lib/flow/WochenRueckblick.svelte`; kein Inhalt, keine Zahl, keine Adresse ändert sich. Am Handy (390) bleibt es eine Spalte.

## Was fällt weg oder rutscht tiefer
- Nichts fällt weg. Die Reihenfolge der Karten ändert sich am Computer leicht, weil eine kurze Karte neben die nächste kurze rückt (`grid-auto-flow: dense`).

## Selbst entschieden
- Selbsterklärend-Prüfung: die Seite beginnt unverändert mit den fünf Zahlen, nichts ist überladen, die Seite wird kürzer; Handy unverändert.
- Erster Ort ist Auswerten › Wochenblick, weil er am Computer die längste einspaltige Seite war (4623 px). Velos, Touren und Heute haben schon Spalten; Woche › Heute abhaken folgt als eigener PR.
- Die lange Liste «Alles, was du angelegt hast» bleibt einspaltig und breit, damit die Zeilen mit «0 Mal» lesbar bleiben.

## Entscheide (eigene Datei `docs/decisions/computer-breite-wochenblick.md`)
- 12.12.2026: Paket 4 «Computer-Breite» wird vor dem Funktionsstopp (17.12.2026 18:00) gebaut, ein Ort pro PR (Noah «7 jetzt»).

## Stand im Plan (roadmap.md / vorhaben.md)
- «App aus einem Guss»: Paket 4 «Computer-Breite» begonnen, erster Ort Auswerten › Wochenblick.

## Prüfschritte (nach dem Merge, am Computer)
1. Auswerten › Wochenblick öffnen (Fenster mindestens 1200 px breit): unter den fünf Zahlen stehen Notiz und Beobachtungen nebeneinander.
2. Weiter unten: «Rhythmus und Vergleich» neben «Gewicht, Meditation und Touren», «Tagestotal» neben «Wochenpensum».
3. Fenster unter 1200 px schmal machen oder am Handy öffnen: eine Spalte wie bisher.
