# Zwei Tourenzahlen angleichen

28.12.2026 · Noah «ja» (Wochenlauf 27.12., Thread «Gesamtklicktest mit meinen Daten»), Fortsetzung von `docs/decisions/tourenjahr-gleich.md`.

- **Entscheid:** Wo die App «Touren» schreibt, sind es Touren; hochgeladene Fahrten stehen mit ihrem eigenen Wort daneben. Die Analyse liest `listTrips` (`src/lib/analyse/data.svelte.js`).
- **Regel dazu:** `tests/tourenzahlen-stelle.test.js` führt die Analyse-Daten in seiner Liste.
- **Verworfen:** den Knopf «Alle n Touren zeigen» so lassen (die Zahl sagte nicht, wofür sie gilt).
