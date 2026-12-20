# Reparatur «Immer so?»: die Frage drängt keine Aufgabe mehr hinter «Alle zeigen»

PR #(folgt) · 20.12.2026 · Auftrag: Hinweis aus dem Material-Thread (heute-startseite.spec.js auf main rot nach «Immer so?»)

## Was ist neu
- Die Frage «Immer so?» steht in «Jetzt dran» nur, wenn dort Platz ist (weniger als vier echte Aufgaben). Vorher kam sie als fünfte Zeile dazu und schob eine Aufgabe (z. B. den Kurzcheck am Velo) hinter «Alle zeigen».
- An vollen Tagen wartet die Frage auf einen ruhigeren Tag. Sie zählt dabei nicht als «heute gefragt».

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die Zahl vier steht jetzt an einer Stelle (`UP_ROOM` in `src/lib/immerso/zaehlen.js`), und «Jetzt dran» liest sie von dort. So passen die Frage und «Alle zeigen» immer zusammen.
- Erklärt sich die Seite selbst, ist nichts überladen, ist nichts schlechter geworden: ja. «Jetzt dran» zeigt wieder genau die Aufgaben wie vor der Probe.

## Entscheide
- keine neuen

## Stand im Plan
- UX mutiger, Probe 5: unverändert, Entscheid ca. 3.1.2027.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute öffnen an einem Tag mit vier Aufgaben in «Jetzt dran»: kein «Alle zeigen» wegen der Frage «Immer so?».
2. An einem ruhigen Tag nach dreimal «Später» derselben Zeilenart: die Frage erscheint wie bisher.
