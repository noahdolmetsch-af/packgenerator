# Test «Warum» wählt ein Update mit Auftrag von Noah

- 02.12.2026: `tests/e2e/update-doku.spec.js` wählt das Update für «Warum» danach, dass sein Auftrag «Noah» nennt (statt nach dem ersten Update mit irgendeinem Auftrag). Grund: Aufträge aus dem Nachtlauf nennen Noah nicht, der Test las dort sein Wort vergeblich. Auftrag: Bündler.
