# Tourenzahlen gleich

20.12.2026 · Noah «ja» (Antwort auf die Frage des Koordinators nach dem Zahlen-Abgleich, Thread «Gesamtklicktest mit meinen Daten»).

- **Entscheid:** «Gefahren in 12 Monaten» zählt überall Touren, nicht Zeilen. Hochgeladene Fahrten ohne Tour stehen getrennt («· 6 hochgeladene Fahrten»). Jede Seite, die Touren zählt, liest `listTrips` (ohne archivierte, ohne Test und ohne die zwei Beispiel-Touren, sobald eine echte Tour existiert) und `ridesLine`.
- **Regel dazu:** Eine Zahl ohne Zeitraum sagt, was sie zählt («insgesamt, auch geplante», «gepackte ohne Rückblick»). Eine neue Seite mit einer Tourenzahl liest `listTrips`, nicht `homeTrips`, und kommt in den Zahlen-Wächter (`zahlen-waechter-seiten.spec.js`).
- **Verworfen:** Touren-Seite zählt weiter Zeilen und der Rückblick auch (zwei Wörter für zwei Zahlen): verwirrt mehr, als es hilft.
