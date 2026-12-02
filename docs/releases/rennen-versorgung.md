# Versorgungs-Check für das nächste Rennen

Auftrag: Noah 02.12.2026 «1b dann c und a», «1a 2a 3a 4c» (Thread «Bikepacking-Rennen: Stand und Ideen zeigen»). Stützt Klarheit (eine Antwort auf «reicht die Versorgung?» statt Suchen in der Route).

## Was ist neu
- Das nächste Rennen in Touren › Rennen › Kommende hat einen fünften Haken «Versorgung» (2a), neben Anmeldung, Route, Packliste und Velo-Countdown.
- Er rechnet nur mit einer geladenen Route (3a): die längste Strecke ohne Laden, Restaurant, Tankstelle oder Wasser. Die Stopps kommen aus deiner Stopp-Datei und aus OpenStreetMap, wie bei «Trockene Strecken» im Teil «Strecke». Ohne Route steht «braucht eine Route», ohne Stopps «noch keine Stopps geladen» mit «Stopps laden».
- Die Grenze stellst du selbst ein (4c): «Grenze: 80 km» unter dem Haken öffnet ein Zahlenfeld; Standard 80 km. Ist die längste Strecke länger, wird der Haken orange mit «n km ohne Laden oder Wasser (km a–b)» und «Auf der Strecke zeigen» führt in den Teil «Strecke».

## Was fällt weg oder rutscht tiefer
- nichts. Die Haken stehen auf dem Handy untereinander, am Laptop reihen sie sich nach Platz.

## Selbst entschieden
- Die Rechnung nimmt dieselbe Funktion wie «Trockene Strecken» (`biggestGaps` mit Art «Wasser», die auch Läden, Tankstellen und Restaurants zählt); es gibt keine zweite Logik.
- Die Grenze liegt pro Rennen im bestehenden Rennen-Eintrag (`supplyKm`, Einstellungen, im Backup); ein leeres Feld oder ein Wert unter 10 setzt wieder auf 80 km. Keine neue Tabelle, daher keine Datenmigration.
- Nur das nächste Rennen bekommt den Haken (wie die vier anderen); die Karten weiter unten bleiben unverändert (Content first).
- Fertig-Regel: Seite = Teil des bestehenden «Kommende»; Absprung = die zwei Links im Haken; Inhalt/Hilfe, Leerzustand («braucht eine Route», «noch keine Stopps geladen» mit Knopf) und nächster Schritt sind im Haken enthalten; Zeile in `docs/app-stand.md` ergänzt.

## Entscheide (eigene Datei `docs/decisions/rennen-versorgung.md`)
- 02.12.2026: Versorgung als fünfter Haken, nur mit Route, Grenze selbst einstellbar, Standard 80 km

## Stand im Plan (roadmap.md / vorhaben.md)
- Rennatlas / Bikepacking: Versorgung fertig; offen: Erfahrungen zurück in den Rennatlas, Anreise-Check.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rennen › Muster-Rennen öffnen, Route und Stopps laden.
2. Zurück zu «Kommende»: der Haken «Versorgung» zeigt die längste Strecke.
3. «Grenze» auf 40 stellen: ist eine Strecke länger, wird der Haken orange; «Auf der Strecke zeigen» öffnet die Strecke.
