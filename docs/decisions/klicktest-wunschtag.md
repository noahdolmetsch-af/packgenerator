# Klicktest 2.5: Wetter am Wunschtag

22.12.2026 · Noah «a) Der gewählte Tag, sonst Wochenende» (Karte vom 22.12. 07:26, Thread «Ganze Tour-Reise live durchklicken»)

- Eine Zeile mit dem Wetter eines Tages steht auf der Karte und im Detail jedes Tourenvorschlags: «Sa. 26.12.: trocken, 3 bis 7 °C, Wind schwach».
- Der Tag ist der des Chips «Wetter?» (bei «Wochenende» der bessere von Samstag und Sonntag), sonst das nächste Wochenende; höchstens 7 Tage voraus (`WISH_AHEAD`).
- Regeln an einer Stelle: `wishLine` in `src/lib/vorschlaege/wetter.js` (Himmel und Wind nach den Grenzen der Ampel). Ohne Vorhersage fehlt die Zeile.
