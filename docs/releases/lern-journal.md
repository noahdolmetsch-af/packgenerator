# Hält es noch? Das Lern-Journal

PR #<Nummer> · 29.12.2026 · Auftrag: Noah «alle Ideen 1-9, 5c» (Thread «Tür «Was die App über dich weiss» bauen», Paket A, Idee 9)

## Was ist neu
- Ich › Was die App weiss: Unter jedem Hebel von «Was zu deinen besseren Tagen passt» steht, wie lange er sich zeigt («Zeigt sich seit mindestens 3 Monaten», 2 Monaten, einem Monat, oder «erst seit den letzten Wochen»). Gerechnet wird dieselbe Auswertung noch einmal für den Stand vor 30, 60 und 90 Tagen, es wird nichts gespeichert (`src/lib/weiss/journal.js`).
- Neue Gruppe «Früher gesehen, heute nicht mehr sichtbar»: Hebel, die sich vor 30 bis 90 Tagen zeigten und heute nicht mehr, mit «Vor n Tagen noch sichtbar, heute nicht.». Ein Hebel mit «Stimmt nicht» steht dort nicht.
- Unter jedem Hebel der Knopf «Teste es 14 Tage»: derselbe Test mit Ende wie in Zusammenhänge (`src/lib/weiss/hebeltest.js`, eine Stelle für beide). Danach steht dort «Dein Test läuft.», und nach den 14 Tagen das Ergebnis des Tests (`VersuchErgebnis`, es bleibt in «Experiment mit Ende»).

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Die Frage des Tests (`askOfLever` in `src/lib/erkenntnisse/words.js`) ist jetzt eine Stelle für Zusammenhänge und die Seite, damit ein fertiger Test an beiden Orten gefunden wird; die Zusammenhänge-Seite sieht gleich aus.
- «Hält seit» zählt in Schritten von 30 Tagen und sagt «mindestens», weil davor oft schlicht zu wenige Tage da waren.

## Entscheide (eigene Datei `docs/decisions/lern-journal.md`)
- 29.12.2026: Lern-Journal (Idee 9, Antwort 5c) gebaut als Zeile unter dem Hebel, nicht als eigene Seite.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Was die App weiss öffnen: unter einem Hebel steht, wie lange er sich zeigt.
2. «Teste es 14 Tage» tippen: «Dein Test läuft.» erscheint.
