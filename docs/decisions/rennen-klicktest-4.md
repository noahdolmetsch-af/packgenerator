# La-Gloria-Klicktest, Paket 4: Ziel und Plan, Tempo-Zahlen, Gewichte erklärt

31.12.2026 · Fortsetzung von `rennen-klicktest-3.md` (Noah «1b 2c 3a» auf drei Entwürfe mit Bildern).

- **1b (Tage):** Die Tour-Seite eines Rennens sagt «Ziel: 2 Tage» und daneben in Orange «Plan braucht 4» (Link zur Strategie), wenn der Zeitplan eine andere Zahl Tage braucht. Die Tage des Plans hält `PlanungSum` im Rennen-Eintrag (`stored.planDays`, `planDaysPatch` in `planung-lib.js`); die Tour-Seite stösst die Rechnung über `SumKeeper` an. `trip.days` ändert sich nicht von selbst.
- **2c (Tempo):** Unter «Tempo im Flachen mit Renngepäck» (Strategie › Die Annahmen) stehen die Vergleichszahlen als Chips: deine Fahrten leer, beladen und Standard; ein Tipp trägt die Zahl ein. Ist beladen schneller als leer, steht dabei «mit Vorsicht».
- **3a (Gewichte):** «Rig-Vergleich» und «Gesamtgewicht entlang der Route» sagen in einem Satz, was in der Zahl steckt. Die Zahlen selbst bleiben.
- **Offen:** das Rennen von 2024 («17 km/h statt 26») steht weiter nur im Rennen-Check; es ist als Text gespeichert, nicht als Zahl, darum kein Chip dafür.
