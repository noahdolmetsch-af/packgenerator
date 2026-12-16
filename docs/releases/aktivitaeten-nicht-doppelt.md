# Aktivitäten: nichts steht doppelt

PR #<Nummer> · 16.12.2026 · Auftrag: Noah «Bitte prüfe auf Duplikate» (Thread «Doppelte Einträge in Aktivitäten entfernen»)

## Was ist neu
- In Training › Aktivitäten (und in der Karte «Letzte Aktivität» auf Heute) steht eine Einheit nur noch einmal: Ein Haken, den die Uhr selbst gemacht hat, wird nicht mehr als «Abgehakt» neben der Strava-Aktivität oder der Zeile «Von deiner Fitbit-Uhr» gezeigt, wenn es dieselbe Einheit ist (`watchTickCovered` in `src/lib/flow/abgeschlossen.js`).
- Neuer Test in `tests/abgeschlossen.test.js` (rot ohne die Änderung, grün mit ihr).

## Was fällt weg oder rutscht tiefer
- Die doppelte Zeile «Abgehakt» bei Uhr-Einheiten (zum Beispiel gestern «Velo draussen» 13:47 und «Gym» 12:34). Von Hand gemachte Haken bleiben, auch neben einer Strava-Fahrt.

## Selbst entschieden
- Nur die Anzeige: es wird nichts gelöscht oder umgeschrieben (Daten-Regel). Die Zahlen in Auswerten sind eine eigene Frage, sie steht als offen in `docs/decisions/aktivitaeten-nicht-doppelt.md`.
- Keine «Was ist neu»-Datei: eine Reparatur ohne neue Funktion.
- Selbsterklärend-Prüfung: die Seite wird ruhiger (weniger Zeilen), nichts kommt dazu, nichts wird schlechter.

## Entscheide (eigene Datei `docs/decisions/aktivitaeten-nicht-doppelt.md`)
- 16.12.2026: Haken der Uhr nie neben derselben Einheit zeigen.

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Training › Aktivitäten öffnen: «Velo draussen» 13:47 und «Gym» 12:34 von gestern stehen nur noch einmal («Von deiner Fitbit-Uhr»).
2. Eine von Hand abgehakte Einheit steht weiter in der Liste («Abgehakt»).
