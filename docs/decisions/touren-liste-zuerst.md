# Touren am Handy: Liste zuerst

05.12.2026 · Auftrag: Noah «1-5a» (Design-Analyse «Design-Potenzial», Bereich 4, Frage 5 «a»)

- **Liste zuerst am Handy**: die Karten der Touren stehen vor Suche, Rennen-Zeile und Traum-Zeile. Das stützt «Inhalt zuerst» (Block 1 in `docs/regeln.md`).
- **Ein Filterknopf**: am Handy sind Feld und die vier Knöpfe hinter dem Knopf «Suchen und filtern» (`compact` in `src/lib/touren/TourBar.svelte`); er steht über «Meine Touren». Am Computer unverändert.
- **Feste Leiste weg**: Touren verwendet die Daumen-Zone (`ui/daumen.css`) nicht mehr für «Neue Tour»; das ersetzt dort FE1. Geräte mit Maus und andere Seiten (Packen › Vorlagen, Material) behalten ihre Leiste.
