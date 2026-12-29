# Wetter: Ortsname und Knopfzeilen

29.12.2026 · Auftrag: Noah «alle Befunde lösen also Reparaturen (ohne Frage, Regel 4)» (Thread «Wetter-Bereich mit impeccable testen»)

- Befund des Tests mit Noahs Backup: Heute schrieb «Zurich», die Wetterseite «Zürich», weil nur sie `shortPlace` nutzte; sieben weitere Stellen schnitten am Komma ab. Entscheid: überall `shortPlace` (eine Stelle, `src/lib/wetter/ort.js`).
- Befund: Am Handy standen drei Wege und drei Links je untereinander, die rechte Hälfte leer (Regel «Dichte Handy», `docs/decisions/dichte-touren-velos.md`). Entscheid: `LinkRow` (neu mit `pills`, damit der Computer unverändert bleibt).
- Folge für die Wächter: `tests/handy-dichte-basis.json`, Zeile `#/wetter@390`, neu 76 Wörter / leer 0,258 / halb 0,181 (vorher 69 / 0,203 / 0,247). Begründung: die Seite ist dichter geworden (mehr Wörter, viel weniger halbleere Zeilen); der höhere Leeranteil kommt von den Abständen zwischen den jetzt zahlreicheren Karten auf dem ersten Bildschirm.
