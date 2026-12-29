# Was die App über dich gelernt hat, gleich vorn (Tür)

PR #<Nummer> · 29.12.2026 · Auftrag: Noah «alle Ideen 1-9, 1a 2c 3c 4b 5c» (Thread «Tür «Was die App über dich weiss» bauen», Paket A, Idee 3)

## Was ist neu
- Auswerten › Stand: Unter der Antwort des Tages steht die Karte «Was die App über dich weiss». Sie zeigt bis zu fünf gelernte Zeilen (was zu deinen besseren Tagen passt, was deine Fahrten zeigen, was dir Freude macht, was «Für heute» gelernt hat) und den Weg «Alle n Zeilen ansehen und beantworten» zur ganzen Seite. «Dein üblicher Bereich» fehlt in der Karte, weil «Dein Normal» direkt darunter steht.
- «Neu diese Woche»: Ein Zusammenhang, den die App vor sieben Tagen noch nicht zeigte, trägt diese Marke, in der Karte und auf der Seite «Was die App weiss». Gerechnet wird er mit denselben Daten noch einmal für den Tag vor sieben Tagen, es wird nichts zusätzlich gespeichert.
- Eine Stelle für die Zeilen: `src/lib/weiss/lernen.svelte.js` liefert sie der Seite und der Karte, damit beide immer dasselbe sagen. «Stimmt nicht» nimmt eine Zeile aus beiden.

## Was fällt weg oder rutscht tiefer
- nichts. «Deine Fragen» und «Dein Normal» rutschen auf Stand um die Höhe der Karte tiefer (der Fall bei fünf Zeilen), die Reiter und alle Adressen bleiben.

## Selbst entschieden
- Ort: gleich unter der Antwort des Tages, nicht darüber (Content first: Die Seite beginnt mit dem, wofür man kommt).
- «Neu diese Woche» nur bei Zusammenhängen («Was zu deinen besseren Tagen passt»), weil nur dort die App einen Stand von vor sieben Tagen nachrechnen kann; die anderen Gruppen kennen kein «neu».
- Leerer Zustand: ohne Zeilen ein Satz, warum, und der Weg zu «Wi gaht's?»; mit nur den üblichen Bereichen ein ruhiger Satz.
- Selbsterklärend: Die Karte hat eine Überschrift, fünf Zeilen und einen Link; sie erklärt nichts doppelt, die Herkunft jeder Zeile steht auf der ganzen Seite.

## Entscheide (eigene Datei `docs/decisions/weiss-tuer.md`)
- 29.12.2026: Tür vorne in Auswerten (Idee 3, Antwort 1a); Lern-Journal (Idee 9) und Tagesakte (Idee 2) folgen im selben Thema.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Stand öffnen: unter der Antwort des Tages steht die Karte mit bis zu fünf Zeilen.
2. «Alle n Zeilen ansehen und beantworten» tippen: die Seite «Was die App weiss» öffnet sich; bei «Stimmt nicht» fehlt die Zeile danach auch in der Karte.
