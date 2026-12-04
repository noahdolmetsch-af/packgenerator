# Auswerten am Computer so breit wie die anderen Orte

04.12.2026 · Noah «1a» auf den impeccable-Gesamttest (Punkt 10): «Auswerten: die Inhaltsspalte ist nur 880 px breit und mittig, alle anderen Orte nutzen 1120 px; der Wechsel zwischen den Orten springt», dazu «Warteliste aufheben, so rasch wie möglich online».

- **Entscheid:** Die Seiten Heute, Woche und Verlauf von Auswerten verlieren die Obergrenze von 880 px und füllen die 1120 px des Ortes (`main.hub`, `src/App.svelte`). Nicht gewählt: schmal lassen, weil Zahlen so besser lesbar seien; die Prüfung mit Heute, Woche und Verlauf bei 1440 px zeigte das Gegenteil nicht.
- **Keine Datenänderung.**
