# Das Routenbuch folgt dem Plan des Rennens

Auftrag: Noah 14.12.2026 21:30 («alles noch nicht gut aufeinander abgestimmt … eine Änderung soll an anderen Orten erkannt werden») und 22:38 «1-5a». Thread «Routenbuch für das Hope1000 erstellen». Erstes von vier Paketen.

## Was ist neu
- Der **Zeitplan im Routenbuch** (`BookPlan.svelte`) hat keine eigenen Felder mehr. Start, Tempo, Pausen, Schlaf und die Art zu schlafen kommen aus dem Plan des Rennens (Reiter «Strategie», `planFromRace` in `src/lib/routenbuch/plan.js`). Die Renntage sind die Etappen der Strategie (sie enden an Betten), dazu alle 25 km Ankunft, Licht und Höhe wie bisher.
- Eine Box «Woher die Zeiten kommen» nennt die Grundlage («Misch: Hotel oder Biwak», Start, Tempo, Pausen) und führt mit «In der Strategie ändern ›» dorthin.
- Hat das Rennen keine Strecke, bleibt eine einfache Schätzung mit denselben Werten der Strategie (`paramsFromRace`).
- Ist das Buch anders lang als die Strecke im Rennen (zum Beispiel 989 gegen 1004 km), steht ein Hinweis; bei bis zu 10 Prozent Unterschied sind die Zeiten auf die Länge des Buchs umgerechnet.
- Der alte eigene Satz Einstellungen (`meta` › `routenbuch-plan:<id>`) wird nicht mehr gelesen und beim Öffnen des Zeitplans entfernt.

## Was fällt weg oder rutscht tiefer
- Die sechs Felder (Start, Höhenmeter pro Stunde, km/h flach, Pausen, Ermüdung, Schlaf ab/bis) und «Zurück zum Standard» im Zeitplan. Wer sie ändern will, tut es in der Strategie, dann gilt es überall.

## Selbst entschieden
- Daten: nur ein Gerätewert (nicht in Sicherung und Abgleich) wird entfernt; die Sicherung und die Rennen-Einstellungen bleiben unberührt. Noah gab das Ja in «5a».
- Die Strategie-Etappen gelten auch für das Licht und die Betten am Tagesende; `planOf` (eigene Rechnung) bleibt nur für den Fall ohne Strecke.
- Prüfregel (Block 1): erklärt sich selbst (eine Box mit einem Satz und einem Link), nichts überladen (sechs Felder weniger), nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/routenbuch-zeitplan-strategie.md`)
- 14.12.2026: Noah «1-5a».

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rennen mit Routenbuch › Zeitplan: die Box sagt, woher die Zeiten kommen; keine Eingabefelder mehr.
2. «In der Strategie ändern ›», Startzeit ändern, zurück: Tag 1 beginnt zur neuen Zeit.
3. Die Zahl der Tage ist dieselbe wie im Reiter «Plan».
