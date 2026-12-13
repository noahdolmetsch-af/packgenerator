# Lieblingsteile bei den Favoriten und «Daraus folgt» beim Wetter

Auftrag: Noah (13.12.2026 16:52, «9-10 in 1 thread») nach dem kompletten Navigationstest; Thread «Bewährtes und Wetter-Folgen sichtbar machen». Ein Thema je Ort ist hier zwei Orte (Heute mit den Favoriten, Rest mit dem Wetter), darum zwei kleine Teile in einem PR; beide nur Anzeige.

Keine Datenänderung: die Gruppe liest den Stern am Teil, «Daraus folgt» liest die gespeicherte Vorhersage, die Packliste, die Velos und den Wochenplan-Link. Das Wegnehmen eines Sterns geht über dieselbe Stelle wie auf «Bewährtes» (mit Rückgängig).

## Was ist neu
- **Favoriten › Lieblingsteile:** unter der Liste (neben «Orte») stehen die fünf zuletzt dabeigewesenen Teile mit Stern aus dem Material, die Zahl aller und der Weg «Bewährtes öffnen: n Teile». «⋯» öffnet das Teil im Material oder nimmt den Stern weg (mit Rückgängig). Bewährtes ist so mit einem Tipp von den Favoriten aus erreichbar (vorher nur über Suche oder Katalog).
- **Wetter › Jetzt › Daraus folgt:** bis zu drei Zeilen unter «Heute»: Regenjacke auf die Packliste der nächsten Tour, «Kette nach Regen» beim Velo, «Morgen eher drinnen» mit dem Wochenplan. Ohne Folge fehlt die Karte.

## Was fällt weg oder rutscht tiefer
nichts.

## Selbst entschieden
- Prüfregel (Block 1): (1) erklärt sich selbst: Überschrift mit Zahl, ein Satz darunter («Dinge mit Stern aus deinem Material. Beim Packen kommen sie zuerst.»); «Daraus folgt» nennt zu jeder Zeile den Grund (Titel) und die Folge (zweite Zeile). (2) Nichts überladen: beide Teile fehlen ganz, solange es nichts zu zeigen gibt; Lieblingsteile zeigt fünf von vielen; Daraus folgt höchstens drei Zeilen. (3) Nichts schlechter: die Favoriten-Liste, «Orte», «Für deine Tour» und alle Wetter-Karten bleiben, wie sie sind.
- **Inhalt zuerst:** «Lieblingsteile» steht unter der Liste (die Skizze hatte die Karte über «Oft gebraucht»); «Daraus folgt» steht direkt unter «Heute», weil es aus dessen Zahlen folgt.
- Grenzen der Regeln (3 Tage voraus, 24 Stunden, 3 mm) stehen als Konstanten in `src/lib/wetter/folgt.js` und lassen sich später anpassen.
- Doppelt gezeigt wird nichts: «Für deine Tour» zeigt weiter den Stand des Regenzeugs, «Daraus folgt» sagt nur dann etwas dazu, wenn noch nicht alles gepackt ist.
- Details: `docs/decisions/lieblingsteile-daraus-folgt.md`.

## Entscheide (eigene Datei `docs/decisions/lieblingsteile-daraus-folgt.md`)
- 13.12.2026: Vorschlag 9 ist nur Anzeige (Stern bleibt am Teil), darum ohne Datenfrage; Vorschlag 10 nur lesen und zeigen.

## Stand im Plan (roadmap.md / vorhaben.md)
- Navigationstest 13.12.: Vorschläge 9 und 10 gebaut. Offen: nichts aus diesen beiden.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Favoriten öffnen: unter der Liste steht «Lieblingsteile» mit fünf Teilen und der Zahl aller. «Bewährtes öffnen» führt zur Seite Bewährtes.
2. Bei einem Teil «⋯» › «Löschen»: der Stern ist weg, das Teil bleibt im Material; «Rückgängig» bringt ihn zurück.
3. Wetter › Jetzt: wo Regen kommt (oder eben fiel), steht unter «Heute» die Karte «Daraus folgt»; ein Tipp auf eine Zeile öffnet Packliste, Velo-Pflege oder Wochenplan. Bei trockenem Wetter fehlt die Karte.
