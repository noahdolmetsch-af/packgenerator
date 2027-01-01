# Ohne Netz nicht neu laden

31.12.2026 · Reparatur ohne Frage (Regel 4a vom 21.12.2026), gefunden beim Test «KI auf dem Gerät» (`localai.spec.js`), der seit dem Frischladen bei fehlendem Teil (PR 2812) auf allen Ständen rot war.

- Fehlt ein Teil der App, weil das Netz weg ist (nicht wegen einer neuen Version), lädt die App sich nicht frisch. Ein Frischladen ohne Netz zeigt nur die «Kein Internet»-Seite des Browsers und nimmt die Offline-Kopie weg.
- Gilt für alle Wege des Frischladens bei fehlendem Teil (`reloadForMissingPart` in `src/lib/nav/lazy.js`: Seiten, Fehlerseite, `start.js`).
