# Frag die App: Sportart und Zeitraum

PR (Nummer folgt) · 14.12.2026 · Auftrag: Noah «c) Jetzt, vor dem Funktionsstopp» (Thread «Fragen an meine Gesundheits- und Sportdaten»)

## Was ist neu
- Der Assistent (und die Suche) beantwortet eine Frage zu einer Sportart über einige Tage: «Wie viel habe ich im letzten Monat meditiert?», «Wie lange war ich in den letzten 30 Tagen auf dem Laufband?», «Wie oft war ich im Gym?». Die Karte nennt die Tage, die Zeit, die Zahl der Einheiten, die gleich vielen Tage davor und wie gezählt wurde; ein Link öffnet die Sportart im Sportjahr.
- Laufband und draussen werden beim Laufen unterschieden (die Uhr sagt «Treadmill», Strava setzt das Rollen-Merkmal).
- «Je Sportart» listet die Bewegung der Tage nach Sportart, jede Zeile mit Link.
- Ruhepuls, HFV, Schlaf und Schritte über einen genannten Zeitraum («letzte 3 Monate», «letztes Jahr») gegen die Tage davor, als Beobachtung ohne Ursache.

## Was fällt weg oder rutscht tiefer
- nichts. Die festen Fragen (Wochenstunden, Schlaf und Ruhepuls der letzten 7 Tage) antworten wie bisher, wenn die Frage keine Sportart und keinen Zeitraum nennt.

## Selbst entschieden
- «Im letzten Monat» heisst die letzten 30 Tage (so fragt man mitten im Monat), nicht der Kalendermonat davor; die Antwort schreibt die Tage immer aus, damit klar ist, was gezählt wurde.
- Ohne Zeitraum gelten die letzten 30 Tage; ein einzelnes Wort in der Suche löst keine Karte aus.
- Zahlen kommen nur von den gemeinsamen Stellen (`einheiten.js`, `messwerte.js`), keine eigene Rechnung. Neu dort: das Merkmal `innen` an einer Einheit (nur lesbar, nichts gespeichert).
- Selbsterklärend, nichts überladen, nichts schlechter: Die Seite bekommt keinen neuen Block; es ändert sich nur, was die Antwortkarte auf eine Frage sagt, dazu ein Beispiel-Chip («Wie viel habe ich im letzten Monat meditiert?»). Fertig-Regel: Absprung ist die Frage selbst; kein neuer Seiteneintrag nötig, Erklärung steht in `docs/app-stand.md`.

## Entscheide (eigene Datei `docs/decisions/frag-sport-zeitraum.md`)
- 14.12.2026: freie Fragen zu Sportart und Zeitraum mit festen Regeln auf dem Gerät (Noah «c» Jetzt)

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung: Ausbau von «Frag deine Daten» (Idee 1 der KI-Ideen) ohne KI.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Öffne den Assistenten, tippe «Wie viel habe ich im letzten Monat meditiert?», tippe «Fragen»: Die Karte nennt Tage, Zeit und Zahl der Einheiten.
2. Frag «Wie lange bin ich in den letzten 30 Tagen indoor gerannt?»: Es zählen nur Läufe, die deine Uhr Laufband nennt.
3. Frag «Wie viele Einheiten habe ich in den letzten 30 Tagen je Sportart gemacht?»: eine Liste mit Link je Sportart.
4. Frag «Wie viele Stunden habe ich diese Woche trainiert?»: weiter die alte Antwort für die ganze Woche.
