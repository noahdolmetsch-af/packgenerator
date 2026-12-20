# Deine Skitour zuoberst auf Heute

Auftrag: Noah 19.12.2026 «1-5a» im Thread «Skitour planen bis Abfahrt vereinfachen», hier Frage 4a: Am Tourtag steht die Tour zuoberst auf Heute mit Zeiten und Start-Check. Bilder vorher/nachher (Handy 390, Laptop 1440×800, Computer 1440×900, Kopie von Noahs Backup, Uhr auf dem Tourtag): `/mnt/project-files/online-bilder/skitour-weg-2026-12-19/paket-d/`.

## Was ist neu
- Neuer Baustein `src/lib/home/heute/bausteine/SkiTourtag.svelte` (fest, `FIXED_BLOCKS` in `src/lib/home/order.js`), Rechnung `src/lib/ski/tourtag.js` (`skiTourToday`, `tourtagRows`, `tourtagStep`).

## Was fällt weg oder rutscht tiefer
- Am Tag einer Skitour rutscht alles unter der Zeile «Abschnitte» um die Karte tiefer (Frage des Moments, Heute abhaken, Für heute …).

## Selbst entschieden
- Siehe `docs/decisions/skitour-tourtag.md`.
- Selbsterklärend, nicht überladen, nichts schlechter: eine Karte mit höchstens sechs Zeilen und einem Knopf, nur am Tourtag.

## Entscheide
- `docs/decisions/skitour-tourtag.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert. Damit sind alle fünf Antworten aus «Skitour planen bis Abfahrt» gebaut.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Skitour für heute planen und unter «Tour planen» ein paar Zeiten eintragen.
2. Heute öffnen: Gleich unter dem Gruss steht «Heute · Skitour» mit den Zeiten und dem Rucksack.
3. «Start-Check am Parkplatz» tippen: Der Start-Check dieser Tour öffnet sich.
