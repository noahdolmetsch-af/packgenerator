# Eine Wochenrechnung: dieselbe Woche auf Training, Wochenplan, Meine Woche und Ziele

Auftrag: Noah «ja» 06.12.2026 (Gesamtklicktest mit seinen Daten, Fund B1), Thread «Wochenplan-Vorschläge verlässlich machen»

## Was ist neu
- **Eine Stelle für die Wochenzahlen** (`src/lib/training/wochenzahlen.js`): «Erledigt» (Stunden und Einheiten) kommt aus der gemeinsamen Wochenrechnung `weekCalc`, derselben wie auf Heute, im Wochenrückblick und in Auswerten. «Geplant» und «Einheiten im Plan» werden ebenfalls nur dort gerechnet.
- **Training › Woche** (`src/pages/flow/TrainingWeek.svelte`, `src/lib/training/week/WeekStatus.svelte`): «Erledigt» zeigt alles, was wirklich gemacht wurde (Haken, Uhr, Strava), nicht mehr nur Strava. Unter «Geplant» und «Erledigt» steht, was die Zahl zählt. Der Ruhetag zählt nicht mehr als geplante Stunden.
- **Wochenplan** (`src/pages/flow/Wochenplan.svelte`): «Plan: a Std von b Std» ist dieselbe Zahl wie «Geplant» auf Training (die Einheiten der Woche von Hand zählen mit).
- **Meine Woche** (`src/pages/flow/Meinplan.svelte`, `src/lib/training/meinplan.js`): erledigte und geplante Stunden sind dieselben Zahlen wie sonst, die Termine des Teams zählen mit; ein Satz über den Zahlen sagt, was «Erledigt» und «Geplant» zählen; «Einheiten gemacht» heisst «Einheiten im Plan abgehakt».
- **Ziele** (`src/lib/ziele/laden.js`): «Noch … bis Sonntag» rechnet mit derselben erledigten Zeit.
- Die alte Rechnung `src/lib/training/abgehakt.js` ist weg (ersetzt, `docs/decisions/woche-abgehakt-zaehlt.md`).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- **Ruhetag und Dehnen/Meditation:** Geplante Stunden zählen Dehnen und Meditation mit und den Ruhetag nicht (so rechnet der Planer, sonst widerspräche seine Zeile über dem Ziel); die Einheiten zum Abhaken zählen Dehnen und Meditation nicht (eigene Zeile), den Ruhetag schon (er gibt den Wochenstern).
- **Haken und später kommende Aufzeichnung:** die Minuten, die Noah beim Abhaken angab, bleiben, auch wenn die Aufzeichnung derselben Einheit dazukommt (sie schliesst sich dem Haken an und zählt nicht zusätzlich). So rechnen auch Auswerten und Heute.
- **Nicht angefasst:** die Seite «Woche» (Planen), der Kopf von Aktiv und die Wochenstern-Zeile «Abgehakt a von b» (sie zählt nur TrainingPeaks-Einheiten, nicht die von Hand geplanten; die Einheiten der Liste sagen dasselbe, wo kein Handplan dabei ist).
- Tests: `tests/wochenzahlen.test.js` (neu), `tests/meinplan.test.js` (Regel angepasst), `tests/e2e/wochenzahlen-eine-stelle.spec.js` (neu), `tests/e2e/woche-abgehakt-zaehlt.spec.js` (angepasst); keine Probe gelockert.

## Entscheide (eigene Datei `docs/decisions/wochenzahlen-eine-stelle.md`)
- 06.12.2026: Noah «ja» auf Reihenfolge, Wächter und wöchentlichen privaten Abgleich.

## Stand im Plan (roadmap.md / vorhaben.md)
- Fund B1 des Gesamtklicktests ist für den Ort Training erledigt; Woche, Aktiv-Kopf, Touren und HFV/Schlaf folgen.
