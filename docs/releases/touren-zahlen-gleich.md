# Tourenzahlen gleich

Auftrag: Noah «ja» am 20.12.2026 nach dem Sonntags-Abgleich (Thread «Gesamtklicktest mit meinen Daten»): «gefahren in 12 Monaten» zeigte auf Touren 29 und im Rückblick 25.

## Was ist neu
- Touren: Die Zeile unter dem Titel zählt jetzt nur Touren («n Touren gefahren in 12 Monaten»), wie der Rückblick und die Tabelle. Hochgeladene Fahrten ohne Tour (Strava, Uhr) zählten bisher mit und machten aus 23 Touren 29.
- Rückblick, Vergangene Touren, Tourenbuch und Tour-Tempo lassen die zwei erfundenen Beispiel-Touren weg, sobald es eine echte Tour gibt (wie die Touren-Seite). Bisher zählten sie dort mit.
- Datenquellen: «50 Touren insgesamt, auch geplante» statt «50 Touren», und auf Auswerten steht «gepackte ohne Rückblick» statt «ohne Rückblick», damit klar ist, was gezählt wird.
- Tests: Der Zahlen-Wächter vergleicht «gefahren in 12 Monaten» auf den drei Seiten (Touren, Rückblick, Vergangene Touren).

## Was fällt weg oder rutscht tiefer
- nichts (nur Zahlen und Wörter ändern sich)

## Selbst entschieden
- Die Zahl kommt von einer Stelle (`listTrips` und `ridesLine`, `src/lib/review/state.js`), die Seiten lesen sie nur.
- «Noch 5 Touren geplant» auf Heute und «6 geplant» auf Touren bleiben: die Heute-Zeile zeigt eine Tour und nennt dann «5 weitere». Kein Fehler.
- Analyse «Alle 53 Touren zeigen» (Tour-Zeilen im gewählten Fenster) nicht angefasst, nur gemeldet.
- Selbstprüfung (Block 1): die Seiten erklären sich besser, nichts Neues, nichts überladen.
- Tests: nichts gelockert, nur Texte angepasst; neue Prüfzeile im Zahlen-Wächter.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- `docs/decisions/touren-zahlen-gleich.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren öffnen: unter dem Titel steht «n Touren gefahren in 12 Monaten». Rückblick öffnen: dieselbe Zahl.
2. Vergangene Touren öffnen: die Zeile nennt dieselbe Zahl, danach «ohne Rückblick».
3. Auswerten › Datenquellen: die Zeile der Touren sagt «insgesamt, auch geplante».
