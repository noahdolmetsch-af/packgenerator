# Handschuh-Modus bleibt am Computer gross

- **05.12.2026, Nachtlauf Fund 5 (Auftrag des Koordinators):** Der Handschuh-Modus soll grosse Tippflächen behalten. Seit dem Mausmodus (`docs/decisions/dichte-mausmodus.md`) rechnete `handschuh.css` mit `--row`, der mit Maus nur 40 px ist.
- Entscheid im Bau: Bei `data-glove='on'` gelten die Fingerwerte aller fünf Tokens, auch mit Maus. Verworfen: `max(var(--row), 56px)` (würde nur Zeilen retten, nicht Knöpfe und Symbolknöpfe, und wäre ein hartes Mass gegen die Stilprüfung `dichte`).
