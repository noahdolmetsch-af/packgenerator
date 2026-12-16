# Aktivitäten: nichts steht doppelt

16.12.2026 · Noah «Bitte prüfe auf Duplikate» (Bilder von Training › Aktivitäten) · Thread «Doppelte Einträge in Aktivitäten entfernen»

- **Befund:** In der Liste standen «Velo draussen» (gestern 13:47) und «Gym» (gestern 12:34) je einmal «Von deiner Fitbit-Uhr» und einmal «Abgehakt». Dazu kamen «Indoor-Velo» (11:52) und «Velo draussen» (11:20) als «Abgehakt» neben der Strava-Fahrt, in deren Zeit sie liegen. Das sind Haken, die die Uhr selbst gemacht hat (`via: 'fitbit'`).
- **Regel:** Ein Haken der Uhr ist keine eigene Zeile, wenn dieselbe Einheit schon als Strava-Aktivität (Regel von `flow/dieselbe.js`: die Zeiten berühren sich, oder gleiche Sportart höchstens 30 Minuten daneben) oder als Zeile der Uhr (die Zeiten berühren sich, Sportart passt) dasteht. Haken von Hand und vom Timer bleiben immer stehen. Es wird nichts gespeichert oder gelöscht: nur die Liste und die Karte «Letzte Aktivität» zeigen die Zeile nicht mehr.
- **Offen (Daten, wartet auf Noahs Ja):** Die Zahlen in Auswerten (Stunden der Woche) können denselben Haken noch einmal zählen. Ihn sauber zu entfernen, wenn Strava später kommt, ändert gespeicherte Haken (`src/lib/stravaticks.js`, «replace» gilt nur für dieselbe Aktivität).
