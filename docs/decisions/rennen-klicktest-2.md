# La-Gloria-Klicktest, Paket 2: Startzeit und Licht eines Rennens

30.12.2026 · Fortsetzung von `rennen-klicktest-paket1.md` (Noah «löse alle probleme», 29.12.2026).

- **A6 Startzeit:** drei Zeiten (06:00 Zeitplan, 08:00 «Wetter pro Fahrtag», 09:00 «Wetter entlang der Route») werden bei Rennen eine: die Strategie-Annahme `startAt` (`assumptionsOf`). Für Touren ohne Rennen bleibt alles wie es war.
- **A7 Licht:** `darkLoad` (`src/lib/toursky.js`) zählt keinen Tag über `MAX_DAY_H` (16 h); der Tag ist kein Plan, wie bei Essen und Trinken in Paket 1.
- **Offen (Paket 2 weiter):** Tempo (A9), Gewichte (A11), Zählung «Bereit?» (A14; gehört mit PR 2758 dem Rennen-Thread).
