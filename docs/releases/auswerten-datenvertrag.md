# Jeder Wert sagt, was er ist und wie viele Tage dahinter stehen

PR #(folgt) · 16.12.2026 · Auftrag: Noah «3b» auf den Entwurf «Auswerten Soll-Ist» (P0 «Datenvertrag»), gebaut im Thread «Bereich Auswerten verbessern». **Entwurf: online erst auf Noahs Wort.**

## Was ist neu
- **Analyse, Seite eines Werts:** Neben «Quelle Fitbit» steht «an 329 von 365 Tagen gemessen» (bei Summen wie Kilometern «an 142 Tagen in 12 Monaten»). Die Klappzeile «Wie wird gerechnet?» gibt es jetzt bei jedem Wert (bisher nur bei der Cardio-Belastung): Was der Wert ist, Quelle, wie gezählt wird und was «üblich» heisst, was ein Tag ohne Wert macht («Zählt nicht mit, nie als 0»), ob etwas doppelt zählen könnte, und die Tage mit der längsten Lücke.
- **Datenquellen:** Unter den Quellen die zugeklappte Zeile «Pro Wert · letzte 12 Monate»: jeder Wert mit seinen Tagen und einem schmalen Balken, «zu wenig» und «seit … kein neuer Wert» als ruhige Zeile; ein Tipp öffnet den Wert.
- **Eine Liste für alle Werte** (`src/lib/auswerten/kennzahlen.js`) und ihr Wächter (`tests/kennzahlen.test.js`).
- In der Analyse heisst die Antwort «Schlaf» aus «Wi gaht's?» jetzt «Schlafgefühl» (vorher zwei Werte «Schlaf»).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Kein neuer Block über dem Inhalt: die Tage in der vorhandenen Quellenzeile, die Erklärung in der vorhandenen Klappzeile, die Liste pro Wert zugeklappt (lädt erst beim Öffnen).
- Name der Klappzeile bleibt «Wie wird gerechnet?» (statt «So gerechnet» aus der Skizze), weil die App das Wort schon hat.
- Der Test `analyse-rechnung.spec.js` sagte «andere Werte haben keine Klappzeile»; er prüft jetzt, dass sie die Klappzeile haben, aber ohne das Rechenbeispiel der Cardio-Belastung (genauso streng).
- Prüfung: Die Seiten erklären sich (jede Zahl sagt, woher sie kommt), nichts überladen (nur zugeklappt und eine Ergänzung in einer bestehenden Zeile), nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/auswerten-datenvertrag.md`)
- 16.12.2026: Noah «3b» (P0 jetzt bauen, online erst auf sein Wort).

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert (P1 Erkenntniskarten und P2 Lernkreislauf folgen als Entwürfe)

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Analyse › Ruhepuls: neben «Quelle Fitbit» steht «an n von 365 Tagen gemessen».
2. «Wie wird gerechnet?» öffnen: sechs Zeilen von «Was» bis «Tage».
3. Auswerten › Stand › Datenquellen › «Pro Wert · letzte 12 Monate»: Ruhepuls mit «n / 365».
