# Widersprüche-Jagd, Runde 3: Zahlen, Heute und Woche

27.12.2026 · Noah «4 weiter» (Thread «Widersprüche auf der ganzen Live-Seite finden und beheben»)

- **Fund A (Fehler, repariert):** Der Hinweis «über dem Wochenplan» (`over`) zeigte auf Woche und Woche planen eine leere Zeile mit Symbol: sein Zweig stand in `subOf` statt in `hintText` (`src/lib/woche/words.js`, seit der Datei-Anlage in PR 2652). Zugleich griff `subOf` auf `h` zu, das dort nicht existiert. Test `tests/woche-hinweis-ueber.test.js` (rot vorher, grün nachher).
- **Fund B (Widerspruch, als Frage an Noah, nicht gebaut):** Zwei «übliche Woche»: Woche und Woche planen nennen «6 h 37» (Mitte der letzten vier ganzen Wochen, `usualWeekMins` in `src/lib/training/wiemeistens.js`, Entscheid «Woche planen einfacher» 07.12.2026), Heute und Auswerten nennen «7 h 55» (Mitte der bis zu 50 Wochen davor, `weekrhythm.js`).
- **Fund C (Widerspruch, als Frage an Noah, nicht gebaut):** Kopf von Woche sagt «1 Velo-Arbeit offen» (zählt einen Vorschlag mit, `sums.bike` in `src/lib/woche.js`), das Wochen-Abschluss darunter «nichts: keine offene Aufgabe oder Velo-Arbeit» (zählt nur eigene Einträge, `weekClose`).
- **Fund D (Beschriftung, Kleinigkeit):** «Letzte Woche: … 159 km» (alle Fahrten) und «8.6 km Velo, −104.5 km zur Vorwoche» auf Heute (nur Velo, Vorwoche 113.1 km) nennen nicht, was sie zählen.
