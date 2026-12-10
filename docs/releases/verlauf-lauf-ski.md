# Lauftempo, Skitouren je Saison, Zonen-Mix

Auftrag: Noah 09.12.2026 («alle 1-12», Analysen 2 und 6). Thread «Alle Auswertungen mit allen Daten sicherstellen».

## Was ist neu
- Rückblick pro Sportart, Karte «Wie dein Körper antwortet»: bei Läufen das Tempo bei ruhigem Puls (130 bis 150) Halbjahr für Halbjahr mit einem Satz gegen das Halbjahr davor; bei Skitouren die Höhenmeter und die Zahl der Touren je Saison; bei jeder Sportart mit Puls der Zonen-Mix der letzten 90 Tage gegen die 90 davor (`src/lib/flow/sportverlauf.js`, `SportVerlauf.svelte`).

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend / nicht überladen / nicht schlechter: in der schon bestehenden Karte, nur wo Daten reichen, nichts bewertet.
- Halbjahre statt Monate beim Laufen (zu wenige Läufe mit Puls); Aufstiegstempo gegen Puls bei Skitouren weggelassen (kaum Puls).

## Entscheide
- `docs/decisions/verlauf-lauf-ski.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Sportjahr › Laufen, nach unten: Tempo je Halbjahr und ein Satz.
2. Auswerten › Sportjahr › deine Skisportart, nach unten: Höhenmeter je Saison.
