# Lange Listen zeigen den Rest auf Tipp

Auftrag: Noah «2b» vom 30.11.2026 (Thread «Neuer Gesamttest mit Noten»), dazu die drei abgeschnittenen Namen aus dem Notentest (Klasse C, ohne Rückfrage).

## Was ist neu
- Kochen (`#/me/alltag/kochen`): unter «Alle Rezepte» stehen zehn Rezepte, dann «… weitere zeigen». Wer den Filter wechselt, sieht wieder die ersten zehn.
- Vergangene Touren (`#/pack/past`): am Handy sechs, am Computer fünfzehn Touren, dann «… weitere zeigen». Die Summen oben zählen weiter alle Touren des Zeitraums.
- Verlauf (`#/me/history` und «Alle Antworten» im Heute-Check, `#/check/history`): am Handy vier, am Computer sieben Tage, dann «… weitere Tage zeigen». Erst wenn alle Tage zu sehen sind, steht «Ältere Werte laden» da.
- Drei Namen am Handy, die mit «…» endeten, brechen jetzt um: der Name im Diagramm von Auswerten › Übergreifende Analyse (Ruhepuls, späte Einheit), die Zeile «Tour» unter den Spitzentagen und die Höhepunkte der Woche im Wochenrückblick (dort steht der Wert am Handy unter dem Namen, damit der ganze Name in eine Zeile passt, ohne mitten im Wort zu brechen).
- `ShowMore` kennt einen eigenen Text (`text`), für «… weitere Tage zeigen».

## Was fällt weg oder rutscht tiefer
- Die Rezepte ab dem elften, die Touren ab der siebten (Handy) und die Tage ab dem fünften (Handy) rutschen hinter einen Tipp. Nichts fällt weg.

## Selbst entschieden
- Die Zahlen (10 Rezepte, 6 und 15 Touren, 4 und 7 Tage) sind so gewählt, dass die Seite am Handy etwa vier Bildschirme lang wird, wie in der Antwort «2b» gemeint.
- Heute und Packen blieben unberührt (Noah «2b»: sie bleiben im Heute-Umbau).
- Keine neue Funktion, darum keine Zeile in `features.js`; kein neuer Text, die deutschen Wörter gab es schon.

## Entscheide (eigene Datei `docs/decisions/lange-listen-mehr-zeigen.md`)
- 30.11.2026: «Mehr anzeigen» nur auf den vier Verlaufs-Listen (Noah «2b»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Notentest: Fund «Zu lange Seiten» für diese vier Listen erledigt; Heute und Packen folgen im Heute-Umbau.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Freie Zeit › Kochen: zehn Rezepte, «… weitere zeigen» zeigt den Rest.
2. Packen › Vergangene Touren am Handy: sechs Touren, dann «… weitere zeigen».
3. Ich › Daten › Verlauf: vier Tage, dann «… weitere Tage zeigen», danach «Ältere Werte laden».
