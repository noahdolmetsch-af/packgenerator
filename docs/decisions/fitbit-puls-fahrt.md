# Puls von der Fitbit auf der Fahrt

07.12.2026 · Auftrag: Noah im Chat (Thread «Puls der Zwift-Fahrt»)

## Was Noah gesagt hat
- 06.12.2026 23:59: «Bitte prüfe, warum wir den puls für die aktivität von fitbit nehmen» (Screenshots: Zwift-Fahrt «Diese Aktivität hat keinen Puls», die Fitbit zeigt für dieselbe Zeit eine Spinning-Einheit mit Ø 140, max 173).
- 07.12.2026 00:00: «Der Grund dafür ist, dass ich die Aktivität mit Swift aufgezeichnet habe, also mit dem Rollcomputer, aber gleichzeitig keinen Pulsgurt hatte und es mit der Uhr Fitbit separat aufgezeichnet habe als Spinning-Einheit. Und daher kommt der Puls.»
- 07.12.2026 00:01: «Ja» auf den Vorschlag: Fehlt einer Fahrt der Puls und hat die Fitbit dieselbe Einheit aufgezeichnet, nimmt die Seite der Fahrt den Puls der Fitbit (Ø, max, Zonen, Verlauf), mit Hinweis «Puls von der Fitbit»; hat die Fahrt einen eigenen Puls, bleibt er massgebend. Dazu die Beschriftung des Relative Effort korrigieren.

## Entscheid
- Eine Fahrt ohne eigenen Puls zeigt auf ihrer Seite den Puls der Fitbit, wenn die Uhr dieselbe Einheit aufgezeichnet hat. Welche Einheit dieselbe ist, sagt die eine Regel `flow/dieselbe.js` (`coveredBy`); gehört die Einheit der Uhr zu einer anderen Fahrt desselben Tages (zum Beispiel einer Garmin-Fahrt), wird sie nicht genommen.
- Nur Ansehen: Der Puls wird nicht in die Fahrt geschrieben. Wochenzahlen, Belastung und Form rechnen wie bisher.
- Ohne Puls heisst der Wert «Relative Effort (Strava)», nicht «aus dem Puls» (Strava rechnet ihn dann vermutlich aus dem Anstrengungsgefühl).
