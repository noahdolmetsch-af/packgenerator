# Fehlt ein Teil der App nach einer neuen Version, lädt sie frisch

31.12.2026 · Auftrag: Noah (Foto «Hier ist etwas schiefgelaufen … Failed to fetch dynamically imported module assets/PlanSheet-….js» auf Heute, Thread «Updates am Handy automatisch laden»)

- Eine offene App fragt nach einer neuen Version noch nach Teilen, die es auf dem Server nicht mehr gibt. Bisher half das nur beim Öffnen einer Seite (`loadPage`); ein Fenster in einer Seite (`{#await import(…)}`) landete auf der Fehlerseite. Jetzt lädt die App bei jedem solchen Fehler einmal frisch (Daten bleiben), höchstens einmal pro Minute, nie während einer Fahrt oder eines Hörstücks (`reloadForMissingPart`, `src/lib/nav/lazy.js`; aufgerufen von der Fehlerseite in `App.svelte` und von `start.js`).
- Die Fehlerseite mit «Neueste Version laden» bleibt, wenn das Frischladen nicht klappt oder schon versucht wurde.
- Reparatur ohne Frage (Regel 4a vom 21.12.2026).
