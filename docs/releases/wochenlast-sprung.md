# Wochenlast-Sprung

Auftrag: Noah 09.12.2026 («Analysen 1 2 3 7», Idee 7). Thread «Alle Auswertungen mit allen Daten sicherstellen».

## Was ist neu
- Training › Analysen, «Belastung pro Woche»: eine volle Woche, die mindestens 30 % und 50 Punkte über dem Mittel der 4 Wochen davor lag, trägt ein ▲, dazu eine ruhige Zeile unter dem Diagramm und beim Zeigen auf die Woche die Zeile «Gegen die 4 Wochen davor» (`loadJumps`, `AnaWLoad.svelte`).

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend / nicht überladen / nicht schlechter: ein Zeichen und eine Zeile im bestehenden Diagramm, nur wenn ein Sprung da ist, kein Rat.
- Schwellen 30 % und 50 Punkte, damit kleine Wochen nicht ständig springen; 3 von 4 Wochen davor mit Aktivitäten.

## Entscheide
- `docs/decisions/wochenlast-sprung.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Training › Analysen, «Belastung pro Woche»: eine Woche weit über den Wochen davor hat ein ▲ und eine Zeile unter dem Diagramm.
2. Auf die Woche zeigen: «Gegen die 4 Wochen davor» mit Prozent.
