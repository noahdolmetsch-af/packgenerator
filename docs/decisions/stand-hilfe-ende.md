# Stand: «Was du hier tun kannst» ans Seitenende

Thread «Bereich Auswerten verbessern», 14.12.2026.

## Was Noah entschieden hat
- **14.12.2026 20:42 Zürich «2a»** auf die Frage 2 «Stand-Kopf»: a) Satz unter dem Titel weg **und** «Was du hier tun kannst» ans Seitenende ★; b) nur der Satz weg. Der Satz ging schon mit «Auswerten kompakter» (PR 2393) weg; dieser PR verschiebt die Zeile.

## Wie
- `src/lib/ui/nachtitel.js` setzt die Zeile hinter eine Marke `[data-hilfe-ende]`, wenn die Seite eine hat (`data-placed="end"`), sonst wie bisher hinter den Titel. Stand (`src/pages/AuswertenHeute.svelte`) setzt die Marke vor die Kacheln am Ende.

## Selbst entschieden
- Nur auf Stand. Andere Seiten bekommen die Marke nur auf Noahs Wunsch.
