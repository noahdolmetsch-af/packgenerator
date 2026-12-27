# Tourenjahr gleich

27.12.2026 · Zahlen-Abgleich im Wochenlauf (Thread «Gesamtklicktest mit meinen Daten»), Fortsetzung von `docs/decisions/touren-zahlen-gleich.md`.

- **Entscheid:** Jede Seite, die Touren zählt oder als Statistik zeigt (Tourenjahr, Jahreszeile, Tourenbuch-Geschichte, Gelernt, Chronik, Datenquellen, Touren, Rückblick), liest `listTrips`. `homeTrips` bleibt für Heute und «nächste Tour».
- **Regel dazu:** `tests/tourenzahlen-stelle.test.js` listet diese Dateien; eine neue Statistik-Seite kommt in die Liste.
- **Verworfen:** Beispiel-Touren überall zählen lassen (dann wären es wieder zwei Zahlen).
