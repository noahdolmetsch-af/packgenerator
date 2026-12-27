# Kursblick: Verlauf gegen den Index und eine Zeile auf Heute

Noah 27.12.2026, Antwort «5 a b c d» auf die Fragen zu «1:1 in kursblick abbilden mit noch vielen weiteren analysen» (Teil 1: `docs/decisions/kursblick-bank.md`).

- **5a:** Verlauf des Depots gegen SMI und Welt-Fonds mit Marken an den Kauftagen: Diagramm in «Das gleiche Geld im Index».
- **5d:** eine Zeile auf Heute, die nur spricht, wenn sich etwas klar bewegt hat. Die Schwelle (2 % beim letzten Schluss) hat Claude gewählt; Noah kann sie ändern (`SCHWELLE` in `src/lib/kurse/heutedepot.js`).
- **Kein Rat:** nur was passiert ist, kein «kaufe» oder «verkaufe».
