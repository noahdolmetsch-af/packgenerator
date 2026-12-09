# Erholung als Wochenwert

08.12.2026 · Noah «1a 2a 3a 4a» (Schritt D: Erholung nach 1 Minute als Wochentrend in Auswerten).

- Eine kleine Karte «Erholung nach einer Minute» im Wochenrückblick (Auswerten › Woche, unter den Zonen und Velos, nicht über dem Inhalt): Schläge, um die der Puls in der ersten Minute nach dem Ende fiel, diese Woche und die 4 Wochen davor.
- Rechenstelle `src/lib/flow/erholung.js` über `recoveryOf` (`flow/pulsdiagramm.js`) und die behaltenen Kurven der Uhr (`watch.curve.*`); nichts wird zusätzlich geholt. Nur Kurven, die mit Zeit nach dem Ende (`tailS`) geholt wurden, zählen.
- Nur Beobachtung, keine Wertung; ohne solche Trainings fehlt die Karte ganz.
