# Wochenlast-Sprung

09.12.2026 · Noah «Analysen 1 2 3 7» (Idee 7 «Wochenlast-Verlauf»). Der Balken «Belastung pro Woche» (Training › Analysen) und die Wächter-Hinweise für die geplante Woche gab es schon; neu ist nur die Markierung eines Sprungs.

- Ein **Sprung** ist eine volle Woche mit mindestens 30 % und mindestens 50 Punkten mehr Belastung als im Mittel der 4 Wochen davor (`loadJumps` in `src/lib/training/week/weeks.js`). Von den 4 Wochen davor brauchen mindestens 3 Aktivitäten; die laufende Woche zählt nie.
- Anzeige: ▲ auf dem Balken, eine ruhige Zeile unter dem Diagramm (die neueste Sprungwoche) und eine Zeile «Gegen die 4 Wochen davor» beim Zeigen auf die Woche. Nur Beobachtung, kein Rat, keine Zahl, die schon an anderer Stelle gerechnet wird (die Last kommt aus `weekLoads`).
- Nur lesen, keine neue Datenart, kein `api/`. Die Ermüdungs-Warnung (Ruhepuls, HFV, Fitness-Anstieg) bleibt, wo sie ist (`src/lib/form.js`).
