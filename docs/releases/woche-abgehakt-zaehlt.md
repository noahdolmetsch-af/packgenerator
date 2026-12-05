# Abgehakte Einheiten zählen bei «Erledigt» mit

PR #NNNN · 05.12.2026 · Auftrag: Noah «1a 2b 3a» (Vorschlag des Koordinators vom 05.12.2026, ersetzt Noahs frühere Antwort «5a»), Thread «Wochenplan-Vorschläge verlässlich machen»

## Was ist neu
- **Abgehakt zählt mit** (`src/lib/training/abgehakt.js`, `weekNumbers` in `src/lib/training.js`, `src/pages/flow/TrainingWeek.svelte`): Eine Einheit des Wochenplans, die mit der echten Dauer abgehakt wurde (Blatt «Wie lange?»), zählt mit dieser Dauer bei «Erledigt» in Training › Woche. Das gilt nur, solange am selben Tag keine Aufzeichnung derselben Sportart da ist. Kommt später eine dazu (Strava, Uhr), ersetzt sie den Haken von selbst.
- **Die kleine Zeile** (`src/lib/training/week/WeekStatus.svelte`): unter «Erledigt» steht «davon 1:30 Std nur abgehakt», solange etwas nur abgehakt ist.
- Dasselbe Mass gilt für «Auf Kurs?», die Stunden dieser Woche, den Rückblick der sechs Wochen und «Verpasst?» (alles, was `weekNumbers` rechnet).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- **Nichts Neues gespeichert, nichts migriert:** Haken und Dauer liegen schon im Wochenverlauf (`training.weeklog`) und im Verlauf der Aufgaben (`flowLog`, Felder `via`, `unit`, `min`); beides nehmen Backup und Sync schon ganz mit (die Zeilen werden unverändert gesichert). Alles andere wird bei jedem Ansehen berechnet; die alten Haken ohne Dauer bleiben ohne Wirkung.
- **Ein Haken ohne Dauer zählt nichts** («nur im Plan» oder keine Minuten gewählt): Noahs «2b» heisst, die echte Dauer entscheidet. Die kleinen täglichen Gewohnheiten, der Ruhetag, die Sauna und Einheiten aus TrainingPeaks (die hat `handSecs` schon) zählen hier nicht.
- **«Dieselbe Sportart am selben Tag»** gilt ohne Mindestlänge: lieber einmal zu wenig als doppelt gezählt (die Vorschläge der Wochenansicht brauchen dagegen die halbe Länge). Der Tag ist der Tag des Hakens. Pendelfahrten ersetzen keinen Haken. Eishockey kennt die Sportart «Hockey» der Aufzeichnung.
- **Meine Woche (Plan)** (`src/lib/training/meinplan.js`) zählt abgehakte Einheiten weiter mit der geplanten Zeit, unverändert; es ist die Planansicht, nicht «Erledigt».
- Tests: `tests/abgehakt-zaehlt.test.js` (alle Fälle) und `tests/e2e/woche-abgehakt-zaehlt.spec.js`; keine Probe gelockert.

## Entscheide (eigene Datei `docs/decisions/woche-abgehakt-zaehlt.md`)
- 05.12.2026: 1a gleiche Sportart am selben Tag, 2b echte Dauer beim Abhaken, 3a Hinweis «davon X Std nur abgehakt» (Noah).

## Stand im Plan (roadmap.md / vorhaben.md)
- Der Punkt «abgehakte Vorschläge zählen bei Erledigt» der Optimierung «1-5a» (05.12.2026) ist erledigt.
