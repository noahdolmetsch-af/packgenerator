# Ein Weg zu deinen Fragen

PR #<Nummer> · 01.12.2026 · Auftrag: Noah 01.12.2026 «Hiermit beginnen, danach 1-9» (Vereinfachung, Punkt 7 «Fragen an dich selbst: ein Weg», Thread «Wie geht's-Fragen täglich sichtbar machen»); Ziel Klarheit

## Was ist neu
- **Heute stellt eine Frage nach der anderen.** Die Zeile «Jetzt dran › Morgen-/Abend-Check» (`Home.svelte`), die Zeile im Körper-Kachel-Block (`BodyTile.svelte`) und der Knopf «Fragebogen öffnen» der Kachel «Heute-Check» (`HeuteCheckTile.svelte`) fallen weg. Die Kachel «Heute-Check» zeigt weiter die Zahl der Antworten, den stärksten Hebel und die zwei Wege «Was zusammenpasst» und «Alle Antworten».
- **Eine Tür zur langen Runde:** «Weitere Fragen» im Streifen «Frage des Moments» (`FrageDesMoments.svelte`). Sie steht als ruhige Zeile unter der offenen Frage, nach der letzten Antwort und nach «Heute nicht»; ist der Streifen ganz weg, steht sie allein als `data-moment-door`, solange es Tag ist (`momentPart` in `src/lib/abfragen/kern.js`: Morgen 05:00 bis 17:59, Abend ab 18:00, nach Mitternacht nichts), auch wenn der Streifen selbst weg ist.
- **Ich › «Wi gaht's?» ist nur noch der Editor.** Die Karte «Heute noch offen/beantwortet» und die Auswertung oben sind weg; die Seite beginnt mit «Deine Fragen». Eine Zeile am Rand sagt, wo man antwortet (Heute, «Weitere Fragen») und wo die Ergebnisse stehen (Auswerten › Verlauf, `data-ab-where`).

## Was fällt weg oder rutscht tiefer
- Fällt weg: die drei Startknöpfe auf Heute (Jetzt dran, Körper-Kachel, Heute-Check-Kachel); die Karte «Heute noch offen» und die Auswertung auf Ich › «Wi gaht's?».
- Rutscht tiefer: die Auswertung steht nur noch unter Ich › Daten › Auswertung und in Auswerten › Verlauf (Link in der Zeile am Rand).
- Bleibt: alle alten Adressen (`#/check/morning`, `#/check/evening`, `#/me/abfragen`), alle Daten und die Suche.

## Selbst entschieden
- **Weitere Türen bleiben vorerst:** «+ Neu › Morgen-Check/Abend-Rückblick», der Einstieg «Wi gaht's?» in Auswerten › Übersicht, der Link im Fenster der Runde und die Tageskarte (Kachel «Morgen- und Abendrunde» und «Tag»-Zeile). Die Tageskarte baut der Heute-Prototyp-Thread mit dem Tagesbogen um; so doppeln wir dort nichts.
- **Die Tür steht auch unter der offenen Frage** (nicht erst nach der letzten Antwort): sonst wäre die lange Runde im Alltag und im Test nur über «Heute nicht» erreichbar, und das würde die Fragen der Runde verändern (eine weggelegte Frage fehlt dann auch dort).
- **«Heute nicht» bleibt wie es ist** (mit dem Heute-Prototyp-Thread abgesprochen, der Tagesbogen kommt danach).
- **Test-Helfer** (`tests/e2e/runde-fixture.js`): die Runde wird jetzt über die eine Tür geöffnet («Heute nicht», dann «Weitere Fragen»).
- **Fertig-Regel:** Absprung: die Zeile am Rand und «Weitere Fragen»; Leer-Zustand und Seite: keine neue Seite; app-stand: Heute, Heute-Check, «Wi gaht's?» angepasst.

## Entscheide
- `docs/decisions/fragen-ein-weg.md`

## Stand im Plan
- Vereinfachung Punkt 7: umgesetzt; Punkte 1 bis 9 laufen in ihren Threads.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute öffnen: unter dem Gruss steht eine Frage; es gibt keine zweite Zeile «Jetzt dran › Check» und keinen Knopf «Fragebogen öffnen» in der Kachel «Heute-Check».
2. Unter der Frage steht die ruhige Zeile «Weitere Fragen»; sie öffnet die lange Runde. «Heute nicht» tippen: sie bleibt allein stehen.
3. Ich › «Wi gaht's?» öffnen: oben «Deine Fragen»; die Zeile am Rand führt zu Auswerten › Verlauf.
