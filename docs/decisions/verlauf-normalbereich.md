# Normalbereich je Sportart

09.12.2026 · Noah «Analysen 1 2 3 7» (Idee 1), gleiche Karte und gleiche Rechenstelle wie `docs/decisions/verlauf-rad.md` (`src/lib/flow/sportverlauf.js`, `normalRange`).

- **Was üblich ist** heisst die mittlere Hälfte (Viertel bis Dreiviertel) der Einheiten der letzten 12 Monate ohne die neueste, für Dauer (auf 5 Minuten), mittleren Puls und mittlere Leistung. Ein Wert braucht mindestens 8 Einheiten, die ihn kennen; alle gleich heisst keine Spanne, dann steht er nicht da.
- Die neueste Einheit wird mit dieser Spanne verglichen; liegt sie darüber oder darunter, steht ein ruhiger Satz («länger als sonst», «Puls höher als sonst»), nichts wird bewertet, kein Ziel.
- Nur lesen, keine neue Datenart, kein `api/`.
