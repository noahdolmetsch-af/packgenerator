# Zusammenhänge: wie weit

PR #<Nummer> · 07.12.2026 · Auftrag: Noah «1-5a» (Thread «App-Aufbau als Übersicht zeigen», Vorschlag 5 der Ansicht «Was ein Haken auslöst»)

## Was ist neu
- Auf der Karte «Was in deinen Tagen zusammenpasst» (Auswerten › Woche) steht bei einer Zeile mit noch zu wenig Daten jetzt «Nach Meditation: Tiefschlaf. 6 von 20 Malen.» und darunter ein schmaler Balken, statt «Noch 14 Mal (6 bisher)». Dasselbe beim Schlafgefühl gegen die Uhr («6 von 20 Nächten mit Antwort»).
- Ab 20 Malen ändert sich nichts: Die Zeile sagt, was sie gefunden hat, mit Sicherheitsangabe und «So gerechnet».

## Was fällt weg oder rutscht tiefer
- Der Satz «Noch N Mal (M bisher)». Die Zahl steht weiter da, als «M von 20».

## Selbst entschieden
- Der Balken sagt nichts über den Zusammenhang aus, nur wie viele Male fehlen. Vor 20 Malen wird weiter nichts behauptet (Regel der Karte).
- Rechnung unverändert (`zusammenhaenge`, `MIN_TIMES` = 20); nur die Darstellung ändert sich.
- Der Test `zusammenhaenge.spec.js` erwartete «Noch 14 Mal (6 bisher)» und erwartet jetzt «Tiefschlaf. 6 von 20 Malen.»: gleiche Aussage, neuer Wortlaut, nicht gelockert.
- Selbst-Erklärung: erklärt sich selbst, nichts überladen (eine Zeile und ein 6 Pixel hoher Balken), nichts schlechter geworden.

## Entscheide (eigene Datei `docs/decisions/zusammenhang-fortschritt.md`)
- 07.12.2026: Zwischenstand «n von 20» mit Balken (Noah «1-5a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Woche öffnen, zur Karte «Was in deinen Tagen zusammenpasst» scrollen.
2. Eine Zeile mit weniger als 20 Malen zeigt «n von 20 Malen» und einen Balken.
3. Eine Zeile mit 20 oder mehr Malen sieht aus wie vorher.
