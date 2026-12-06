# Abgehakte Einheiten zählen bei «Erledigt» mit

Noah «1a 2b 3a» 05.12.2026 auf den Vorschlag des Koordinators («saubere Lösung ohne Risiko»); ersetzt Noahs frühere Antwort «5a» (abgehakte Vorschläge zählen nicht).

- **1a: Was gilt als passend?** Die gleiche Sportart am selben Tag. Gibt es an diesem Tag eine Aufzeichnung derselben Sportart, zählt die Aufzeichnung und nicht der Haken.
- **2b: Welche Zeit zählt?** Die echte Dauer, die Noah beim Abhaken eingibt (Blatt «Wie lange?»; die Dauer steht schon in `flowLog.min`). Ein Haken ohne Dauer zählt nichts.
- **3a: Sichtbar machen?** Unter «Erledigt» steht eine kleine Zeile «davon X Std nur abgehakt».
- **Ohne Risiko:** Gespeichert werden nur Haken und Dauer (schon vorhanden). Alles andere wird bei jedem Ansehen berechnet, es gibt keine Umstellung bestehender Daten. Kommt später eine Aufzeichnung dazu, ersetzt sie den Haken von selbst; nimmt man sie weg, zählt der Haken wieder.
- Code: `src/lib/training/abgehakt.js`; Tests: `tests/abgehakt-zaehlt.test.js`, `tests/e2e/woche-abgehakt-zaehlt.spec.js`.
- **Seit 06.12.2026 ersetzt:** Die Rechnung `src/lib/training/abgehakt.js` ist weg. «Erledigt» kommt jetzt aus der gemeinsamen Wochenrechnung (`docs/decisions/wochenzahlen-eine-stelle.md`); die Regel dieser Entscheidung (Haken mit Dauer zählt, eine Aufzeichnung derselben Einheit schliesst sich ihr an, «davon X Std nur abgehakt») bleibt, nur hat der Haken die Minuten, die Noah angab, auch wenn eine Aufzeichnung dazukommt.
