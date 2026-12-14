# Zeitplan im Routenbuch

Auftrag: Noah 13.12.2026 22:31 «jetzt» (Anrufliste, Zeitplan, Buch alle 5 km), Thread «Routenbuch für das Hope1000 erstellen».

## Was ist neu
- Neuer Reiter **«Zeitplan»** auf der Buchseite (`src/lib/race/book/BookPlan.svelte`, Rechnung `src/lib/routenbuch/plan.js`).
- Aus Start und Tempo (Höhenmeter pro Stunde, km/h flach, Pausen, Ermüdung pro Tag, Schlaffenster) die **Renntage** mit Start, Ende, Kilometern und Höhenmetern; am Tagesende Betten und Komfort-Orte in Reichweite.
- **Alle 25 km** Ankunftszeit, Licht (Tag, Dämmerung, Nacht) und Höhe.
- Die Buchdatei trägt jetzt die Linie der Strecke (`rt`, `rtStep`) fürs Licht; `bookOf` behält sie.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Daten: die Einstellungen sind ein neuer Eintrag in `meta` nur auf dem Gerät (`routenbuch-plan:<id>`), wie die Haken (Noah «3a» 13.12.); kein Schema-Wechsel, kein `api/`. Die Karte nennt das ausdrücklich.
- Startvorgabe Sa 12.6.2027 06:00 wie im ersten Buch; hat das Rennen ein Datum, gilt dieses um 06:00.
- Schweizer Zeit mit festem Versatz vom Start (Rennen im Juni, keine Zeitumstellung).
- Kein neuer Funktionseintrag (gleiche Funktion «Routenbuch»).
- Prüfregel (Block 1): erklärt sich selbst (Satz «Schätzung, kein Versprechen»), nichts überladen (drei Karten), andere Reiter unverändert.

## Entscheide (eigene Datei `docs/decisions/routenbuch-zeitplan.md`)
- 13.12.2026: Noah «jetzt» zu allen drei Teilen; Zeitplan zuletzt.

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Neueste Buchdatei laden (Info › «Andere Datei laden»), Reiter «Zeitplan»: Tage, Betten am Tagesende, Zeilen alle 25 km mit Licht.
2. «km/h flach» ändern: der Plan ändert sich; Seite neu laden: die Zahl bleibt; «Zurück zum Standard».
