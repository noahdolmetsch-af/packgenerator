# Symbole in «Alle Auswertungen»

13.12.2026 · Noah «1-5a» (Frage 1a, Idee 2, Thread «App stylisher machen mit Symbolen»)

- **Beschlossen:** Jeder Einstieg der Karte «Alle Auswertungen» (Auswerten) trägt ein kleines Symbol (16 px, Farbe des Ortes) vor dem Namen.
- **Regel:** Die Zuordnung steht in `src/lib/auswerten/alle-symbole.js`, nach der Id des Einstiegs (nie nach dem angezeigten Text); `tests/alle-symbole.test.js` prüft, dass jeder Einstieg ein Symbol hat und kein Symbol übrig bleibt. Ein neuer Einstieg in `alle.js` braucht dort eine Zeile.
