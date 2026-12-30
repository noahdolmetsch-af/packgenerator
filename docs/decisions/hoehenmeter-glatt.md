# Höhenmeter aus geglätteten Höhen zählen

29.12.2026 · Auftrag: Noah «a) Glätten, für alle Strecken» (Thread «Rennen-Bereich mit impeccable testen»)

- Anlass: Die drei GPX-Dateien von La Gloria ergaben in der App 13 685 Höhenmeter, das Roadbook nennt 7 000. Der rohe Track zählt jedes Zittern der Höhenwerte mit.
- Entscheid: Die Höhenmeter jeder geladenen Strecke (Tour und Rennen, auch die Abschnitte eines Rennens) werden aus Höhen gezählt, die zuerst über etwa 200 m geglättet sind (alle 10 m ein Punkt, gleitender Mittelwert über 21 Punkte, dann die 3-m-Schwelle wie bisher). Eine gemeinsame Rechnung: `gainOfSeries` und `gainOfTrack` in `src/lib/map/fineprofile.js`.
- Für La Gloria kommen so etwa 7 300 bis 7 600 Höhenmeter heraus.
- Nicht geändert: aufgezeichnete Fahrten (Uhr-Daten) behalten ihre Zahlen, und bereits gespeicherte Strecken behalten ihre alten Zahlen, bis die Datei neu geladen wird.
