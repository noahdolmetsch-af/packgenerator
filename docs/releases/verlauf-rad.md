# Watt pro Herzschlag, Monat für Monat

Auftrag: Noah 09.12.2026 («alle 1-12», Analyse 1). Thread «Alle Auswertungen mit allen Daten sicherstellen».

## Was ist neu
- Rückblick pro Sportart: unten die Karte «Wie dein Körper antwortet» mit Watt pro Herzschlag der ruhigen Fahrten als Linie zum Antippen (Monat für Monat, Tabelle möglich), einem Satz gegen die 90 Tage davor und, bei langen Fahrten, wie oft der Puls gegen Ende um 3 % oder mehr stieg (`src/lib/flow/sportverlauf.js`, `src/lib/flow/SportVerlauf.svelte`).
- `anstiegPct` in `einheitfakten.js`: dieselbe Rechnung wie «Pulsanstieg» auf der Seite einer Fahrt, mit kleinem Anstieg; `pulsAnstieg` bleibt gleich.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend / nicht überladen / nicht schlechter: eine Karte ganz unten, nur wo Daten reichen (Content first), nichts bewertet.
- Zone-2-Grenze aus den eigenen Zonen der App; Karte unabhängig vom Zeitraum, damit sie nie leer wird, wenn der Zeitraum kurz ist.

## Entscheide
- `docs/decisions/verlauf-rad.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Sportjahr › deine Radsportart öffnen, nach unten: Karte «Wie dein Körper antwortet» mit Linie.
2. Auf einen Monat zeigen: Watt pro Herzschlag und Zahl der ruhigen Fahrten stehen oben.
