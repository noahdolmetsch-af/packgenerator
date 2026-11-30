# Testserver-Zeitlimit: 300 statt 180 Sekunden

30.11.2026 · Auftrag: Noah «a» auf der Entscheidungskarte «Wie sollen die Testserver-Timeouts in der Prüfung behoben werden?» (30.11.2026 16:35)

- **Entscheid:** In `playwright.config.js` wartet der Testserver-Start (`webServer.timeout`) 300 statt 180 Sekunden.
- **Grund:** Der Start besteht aus dem Bauen der App und dem Starten der Vorschau. Gemessen am 30.11.2026: guter Lauf Bauen 110 Sekunden, Server bereit nach 156 Sekunden (Reserve 24); langsamer Lauf Bauen 170 Sekunden, dann Zeitlimit, ohne dass ein Test lief («Timed out waiting 180000ms from config.webServer», PR 1899, 1914, 1915).
- **Kosten:** keine; ein gesunder Lauf wird nicht langsamer, nur ein hängender Start wird später aufgegeben.
- **Abgelehnt:** (b) einmal bauen und das Ergebnis teilen (grosser Umbau von `deploy.yml`, bleibt als späterer Schritt offen); (c) nichts ändern (jeder rote Lauf braucht dann einen Neustart von Hand).
