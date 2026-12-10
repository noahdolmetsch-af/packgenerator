# Wochenblick: ganze Wochen im Verlauf

PR #… · 09.12.2026 · Auftrag: Noah 09.12.2026 «mache einen browser test … ob die daten aus abhaken und aus fitbit und health alle addiert und individuell stimmen» (Thread «Daten in der ganzen App mit echtem Backup prüfen»)

## Was ist neu
- **Verlauf und alle Zahlen** (`#/flow/review/tile?k=…`, unter Auswerten › Wochenblick): Die Balken und die Tabelle zählen frühere Wochen jetzt **ganz** (Montag bis Sonntag), die laufende Woche bis heute mit «bis jetzt». Vorher zählte jede frühere Woche nur bis zum heutigen Wochentag; an einem Mittwoch stand bei KW 48 «1.7 h», obwohl die ganze Woche 7.4 h hatte (nachgerechnet mit einer Kopie von Noahs Backup, nur Zahlen).
- Der Satz oben vergleicht weiter fair: «Diese Woche bis jetzt 2 h; die 7 Wochen davor hatten bis zum gleichen Wochentag im Mittel …». So wird eine laufende Woche nie an ganzen Wochen gemessen.
- Die Stunden zählen jetzt auch die abgehakten Einheiten des Trainingsplans (`sessions`), wie Training › Woche (`doneWeek`); vorher fehlten sie nur hier. Bei Noahs Daten ändert das heute nichts.
- «So wurde gezählt» bei den Stunden sagt jetzt, was wirklich zählt (Haken mit Minuten oder üblicher Dauer, Strava, Uhr, Trainingsplan; ohne Gewohnheiten, Arbeitsweg, Tourentage). Vorher stand «Strava plus Minuten aus Aktiv».

## Was fällt weg oder rutscht tiefer
- Der Satz «Jede Woche für die gleichen Tage gezählt wie die gezeigte Woche» (er ersetzt durch «KW 50 bis heute, die Wochen davor als ganze Wochen»).

## Selbst entschieden
- Ganze Wochen statt gleicher Tage für die Balken: so stand es schon für Auswerten › Woche («Ältere Wochen zählen ganz», `docs/releases/wochenrueckblick-aeltere-wochen.md`), und der Link «Verlauf der Stunden über 8 Wochen» unter «die 8 Wochen davor, jede ganz» zeigte bisher andere Zahlen als die Liste darüber. Jetzt sind beide gleich.
- Gilt für alle Werte des Verlaufs (auch Aktivzonenminuten, Km, Regen, Meditation, die als Summe genauso zu klein aussahen); Mittelwerte (Ruhepuls, Schlaf) ändern sich kaum.
- Selbsterklärend geprüft: Die Seite sagt unter dem Satz in einer Zeile, was die Balken zählen; nichts kommt dazu, die laufende Woche trägt ein leises «bis jetzt».

## Entscheide
- keine neuen (folgt dem bestehenden Entscheid «Ältere Wochen zählen ganz»)

## Stand im Plan
- Datenqualität (Thread «Daten in der ganzen App mit echtem Backup prüfen»): erster behobener Fund; der Bericht mit allen Funden liegt privat im Projektordner.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Wochenblick öffnen, auf die Stunden tippen: unter dem Satz steht «KW … bis heute, die Wochen davor als ganze Wochen (Montag bis Sonntag)».
2. KW 48 zeigt etwa 7.4 h (nicht 1.7 h); in Auswerten › Woche mit KW 48 steht dieselbe Stundenzahl.
3. Die laufende Woche trägt «bis jetzt», der Satz oben sagt «bis zum gleichen Wochentag».
