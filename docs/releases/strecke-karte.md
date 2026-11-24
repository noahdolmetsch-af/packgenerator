# Strecken-Karte beim Planen: grössere Karte, vier Zahlen

PR #<Nummer> · 24.11.2026 · Auftrag: Noah «1-5a» (impeccable Touren, Punkt 4b; Thread «Packen nach Taschen am Bike ausbauen»)

## Was ist neu
- Die Karte der Strecke einer geplanten Tour ist am Handy höher (etwa 220 statt 160 Pixel).
- Darunter stehen vier grosse Zahlen: Distanz, Aufstieg, Anstiege, Fahrzeit (ohne Höhenprofil nur die, die es gibt).
- «Wie neu ist diese Route für mich?» ist eine Linkzeile mit Pfeil, daneben ein «?». Der Satz «Nach einer Fahrt kannst du Stücke als gut oder schlecht markieren …» steht hinter dem «?».

## Was fällt weg oder rutscht tiefer
- Weg: die graue Zeile «km · Hm · Nächte» unter dem Titel (die Zahlen stehen jetzt unter der Karte) und «km · Nächte» unter der Karte; der Erklärsatz steht nicht mehr offen unter der Strecke.
- Tiefer: nichts. Höhenprofil, Anstiege, Brunnen und Werkstätten bleiben wie sie sind.

## Selbst entschieden
- Die Zeile unter dem Titel zeigt nur noch die Nachtstopps; die Zeile unter der Karte nur die Orte.
- Die Zahl «Anstiege» zählt wie die Liste darunter (kleinster Anstieg wie dort eingestellt) und fehlt, wenn die Strecke kein Höhenprofil hat.
- Die Fahrzeit rechnet wie bisher mit dem Standardtempo (16 km/h plus Anstiege).
- Die Karte behält am Computer ihre Form; nur am Handy ist sie höher (`fit` in `StaticMap.svelte`, andere Karten ändern sich nicht).
- Daten: nichts neu gespeichert.
- Wächter: `tests/e2e/strecke-karte.spec.js`.

## Entscheide (eigene Datei `docs/decisions/strecke-karte.md`)
- 24.11.2026: Strecken-Karte beim Planen, grössere Karte und vier Zahlen (Noah «1-5a», impeccable Touren)

## Stand im Plan (roadmap.md / vorhaben.md)
- impeccable Touren, Punkt 4b (Strecken-Karte beim Planen) gebaut

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine geplante Tour mit GPX öffnen (Handy): die Karte ist gross, darunter vier Zahlen, dann das Profil.
2. Auf das «?» neben «Wie neu ist diese Route für mich?» tippen: der Satz zum Markieren erscheint.
3. «Wie neu ist diese Route für mich?» antippen: die Zeile «x % dieser Route sind neu für dich» erscheint.
