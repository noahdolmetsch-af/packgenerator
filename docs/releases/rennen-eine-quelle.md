# Start und Tage eines Rennens aus einer Quelle

Auftrag: Noah 14.12.2026 21:30 («eine Änderung soll an anderen Orten erkannt werden, zum Beispiel die Anzahl Tage») und 22:38 «1-5a». Thread «Routenbuch für das Hope1000 erstellen». Zweites von vier Paketen.

## Was ist neu
- **Tag des Starts und Tage sind die der Tour.** `raceOf` (`src/lib/race/race.js`) nimmt den Tag aus `trip.startDate`, die Uhrzeit aus «Start und Ziel»; Kopf, Planung, Plan, Karte, Anstiege, Unterwegs, Danach, Routenbuch und Rennliste lesen also dieselbe Stelle.
- Die Karte **«Start und Ziel»** der Strategie schreibt Starttag und «Ziel: Tage» auf die Tour (vorher: nur ins Rennen, getrennt von der Tour). Das Feld «Ziel: Tage» zeigt die Tage der Tour.
- Ein altes gespeichertes Ziel in Tagen (`targetDays`) wird beim Öffnen des Rennens **einmal** auf die Tour verschoben und aus dem Rennen entfernt (`promoteDays`, in `RaceDetail.svelte`). Szenarien (Reiter «Plan») behalten Start und Tage und stellen sie beim Zurückholen auf der Tour ein; «Rückgängig» holt beides zurück.
- «Zielzeit nonstop» nimmt als Vorschlag den Start des Rennens.

## Was fällt weg oder rutscht tiefer
- Das Ziel in Tagen ist nicht mehr «offen»: es ist immer die Zahl der Tage der Tour (mindestens 1).

## Selbst entschieden
- Daten (Noah «5a»): geprüft mit der Kopie der Sicherung vom 14.12. 18:03. Von sechs Rennen ändert sich genau eines: bei Hope 1000 werden die Tage der Tour von 10 auf 12 gesetzt (dein Ziel aus der Strategie); alle Startzeiten bleiben gleich.
- Die Tage der Tour wirken auch überall dort, wo sie schon bisher gelesen wurden (zum Beispiel im Kalender des Rennens); sie ändern sich nur, wo du sie in der Strategie neu setzt.
- Prüfregel (Block 1): erklärt sich selbst (ein Satz in der Box), nichts überladen, nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/rennen-eine-quelle.md`)
- 14.12.2026: Noah «1-5a».

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rennen › Strategie › «Start und Ziel»: Starttag und «Ziel: Tage» ändern; der Kopf («startet in … Tagen») und der Reiter «Planung» zeigen dasselbe.
2. Hope 1000: «Ziel: Tage» zeigt 12; der Reiter «Plan» und das Routenbuch nennen dieselbe Zahl Tage.
