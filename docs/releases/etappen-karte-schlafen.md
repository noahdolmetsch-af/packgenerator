# Etappen, Betten und eine grosse Karte

PR · 18.12.2026 · Auftrag: Noah «1-5a» (Thread «Etappen, Übernachtung und Karte bündeln»)

## Was ist neu
- Die Karte unter «Strecke» einer Tour öffnet sich mit einem Tipp gross (auch der Knopf in der Ecke): ziehen zum Verschieben, Zoomen mit zwei Fingern oder Mausrad, jeder Tag in einer eigenen Farbe, die Nächte als Rauten mit Namen, die Anstiegs-Zahlen antippbar.
- Neues Fenster «Etappen planen» (unter «Etappen» und in der grossen Karte): Mit «−» und «+» stellst du die Zahl der Tage ein, die App teilt die Strecke nach Fahrzeit mit deinem eigenen Tempo auf und zeigt von jedem Tag Kilometer, Höhenmeter und Fahrzeit, dazu eine Karte mit den Tagen.
- Am Ende jedes Tages sucht das Fenster auf Tipp Betten entlang der Strecke (Hotel, Hütte, Camping, Biwak); ein Tipp macht ein Bett zum Ort der Nacht. «Plan übernehmen» legt Tage und Etappen in die Tour, mit Rückgängig.
- Reparatur: Auf der Seite «Wetter, Licht und Essen» deiner eigenen Route sucht «Wo schlafen» jetzt auch dort, wo deine Etappen enden (vorher nur am Start und am Ziel).

## Was fällt weg oder rutscht tiefer
- nichts. «Einteilen» von Hand bleibt neben «Etappen planen».

## Selbst entschieden
- Siehe `docs/decisions/etappen-karte-schlafen.md`.
- Selbstprüfung (Block 1): Die Seite erklärt sich selbst (der Knopf in der Kartenecke und der Name «Etappen planen» sagen, was sie tun); nichts ist überladen (kein neuer Block über dem Inhalt, nur ein Eckknopf auf der Karte und ein Link in der Zeile von «Etappen»); nichts ist schlechter (die Anstiegs-Zahlen der kleinen Karte tippen wie vorher).
- Fertig-Regel: (1) Seite: Teil der Tourseite, kein eigener Eintrag in `features.js` (wie «Route ändern»); (2) Absprung: Karte, Zeile «Etappen» und grosse Karte; (3) Wissen: keine neue Seite mit Karte «Was du hier tun kannst»; (4) leerer Zustand: ohne Strecke sagt das Fenster, was fehlt; (5) nächster Schritt: «Plan übernehmen» zeigt die Etappen auf der Tourseite; (6) App-Stand: neue Zeile in `docs/app-stand.md`.

## Entscheide (eigene Datei `docs/decisions/etappen-karte-schlafen.md`)
- 18.12.2026: Noah «1-5a».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Tour mit GPX-Strecke öffnen (Planen) und auf die Karte unter «Strecke» tippen: sie öffnet sich gross.
2. Ziehen und zoomen; bei einer Tour mit mehreren Tagen sind die Tage farbig, die Nächte als Rauten markiert.
3. «Etappen planen» antippen, die Tage mit «+» und «−» ändern, «Betten am Ende jedes Tages suchen» tippen, ein Bett wählen.
4. «Plan übernehmen»: auf der Tourseite stehen die neuen Etappen; «Rückgängig» nimmt sie zurück.
