# Vorlagen-Seite: Noahs Antworten auf die fünf Fragen (Impeccable-Test 01.01.2027)

Noah 01.01.2027 08:58 (Zürich): «1a 2a 3a 4a 5a», also jeweils die Empfehlung ★ des Tests.

- **1a Aufräumen:** eine zugeklappte Zeile «N Vorschläge ›» öffnet ein Fenster; die Seite wird wieder kurz. Die Regeln der Vorschläge bleiben, nur die Darstellung wechselt (Rechenstelle `aufraeumen.js` unter `src/lib/tpl`).
- **2a Sammel-Knopf:** «Alle n Beschreibungen übernehmen», ein Tipp mit einem Rückgängig für alle (`applyDescriptions`). Nur englische Beschreibungen, nur bestehende Vorlagen; was du getippt hast, gilt.
- **3a Abschnitte:** die geschlossene Zeile «Abschnitte» ersetzt die Chipreihe «Auf dieser Seite» (`jumps` der Vorlagen-Seite in `src/lib/hints.js` sind leer, wie bei Meditation).
- **4a Zeilentext:** Teile und Gewicht zuerst, Bausteine klein darunter (höchstens zwei und «+ 2»; `blocksShort` in `src/lib/tpl/view.js`).
- **5a Aus deinen Touren:** folgt der Tourart, ein Statuswort, am Handy kleiner Knopf rechts (`tripSources` mit Tourart).
- Offen, nicht gefragt und nicht gebaut: Menü-Wörter der Zeile (F8: Bearbeiten/Duplizieren/Archivieren gegen Ändern/Kopieren/Ausblenden), der blaue Stern im Kopf, das Unterstreichen von «Zurückholen».
