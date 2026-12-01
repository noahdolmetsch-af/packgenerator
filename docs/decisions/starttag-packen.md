# Starttag: erst Packen

Meldung des Bündlers 01.12.2026 (App-Fehler aus PR 1937, vom Wackel-Thread belegt); Thread «Packen nach Taschen am Bike ausbauen».

- Am Starttag vor «Packen abschliessen» steht eine Tour im Tour-Pfad noch in «Vorbereiten» und «Als Nächstes» ist «Packen» (wie `mainStep` in `phase.js` und der Packtag es schon taten). «Unterwegs» beginnt mit «Packen abschliessen» oder sobald jemand losgefahren ist (`goDays`).
- Selbst entschieden, weil es einen sichtbaren Knopftext berührt: Der Knopf sagt am Starttag «Weiter mit Packen» (vorher, vor PR 1937, «Weiter zu Packen»; seit PR 1937 einheitlich «Weiter mit …»), nicht «Weiter mit Körper» oder «Weiter mit Velo»: Form und Velopflege sind Sache der Tage davor. Ändert Noah das, ist es eine Zeile in `stand.js`.

Ersetzt: nichts (PR 1937 hatte am Starttag versehentlich «Weiter mit Losfahren» vor dem Packen).
