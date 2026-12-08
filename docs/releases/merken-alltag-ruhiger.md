# Merken und Alltag ruhiger

PR #<Nummer> · 08.12.2026 · Auftrag: Noah «1a 2a» (impeccable-Test Woche, Funde 1 und 2), Thread «Merken und Kleinkram aufräumen»

## Was ist neu
- **Planen › Merken** (`src/pages/Merken.svelte`): der gestrichelte Knopf «Neues To-do» entfällt; das Eingabefeld (mit «Hinzufügen», Heute/Morgen/Wochenende, «Mehr …») ist der eine Weg. Suche und die Chips «Geburtstag» und «Pflanze» stehen unter der Liste. Der Platzhalter «Neues To-do …» wird am Handy nicht mehr abgeschnitten; das Beispiel mit dem Tag in den Wörtern steht in der Anleitung des Ortes (`src/lib/guides.js`).
- **Ich › Alltag** (`src/lib/stand/StandAlltag.svelte`, `src/lib/stand/alltag.js` neues Feld `any`): die Zahlenkarte erscheint nur, wenn eine der drei Zahlen einen Wert hat; ohne Chart steht kein zweiter Satz zur Challenge mehr.

## Was fällt weg oder rutscht tiefer
- Der Knopf «Neues To-do» (gestrichelt) auf Merken fällt weg: «Mehr …» im Eingabefeld öffnet dasselbe Fenster.
- Suche und «Geburtstag»/«Pflanze» rutschen unter die Liste.
- Die Karte «Dein Stand» auf Alltag fällt weg, solange alle drei Zahlen leer sind; der Satz «Keine Challenge «Draussen» am Laufen …» unter den Zahlen fällt weg (die erste Zahl führt zu den Challenges).

## Selbst entschieden
- Platzhalter nur «Neues To-do …» (kein Platz für das Beispiel am Handy); das Beispiel steht in der Anleitung.
- Die Suche steht unter der Liste, wie Noah entschieden hat; sie erscheint weiter nur, wenn es To-dos oder Notizen gibt.
- Wann die Zahlenkarte erscheint: Challenge läuft, oder Einkaufsliste hat einen offenen Punkt, oder eine Vertragsfrist liegt voraus (der Wert «0 leer» zählt nicht).
- Selbsterklärend: Merken beginnt mit dem Feld, nichts ist überladen; Alltag beginnt mit den Helfern, wenn nichts zu melden ist.
- Fünf Tests öffnen das volle Fenster jetzt über «Mehr …» statt über den entfallenen Knopf (geändert, nicht gelockert).

## Entscheide (eigene Datei `docs/decisions/merken-alltag-ruhiger.md`)
- 08.12.2026: Noah «1a 2a»

## Stand im Plan (roadmap.md / vorhaben.md)
Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Planen › Merken öffnen: unter dem Titel das Feld «Neues To-do …», kein gestrichelter Knopf, «Mehr …» öffnet das volle Fenster.
2. In Merken nach unten: Suche und die Chips «Geburtstag» und «Pflanze» stehen unter den To-dos.
3. Ich › Alltag: ohne laufende Challenge, ohne offenen Einkaufspunkt und ohne Vertragsfrist keine Zahlenkarte.
