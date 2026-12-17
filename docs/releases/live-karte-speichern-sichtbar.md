# Karte speichern: jetzt siehst du, dass es geht

PR #<Nummer> · 16.12.2026 · Auftrag: Noah, Bild «Karte speichern funktioniert nicht» und «Keine Rast / Verpflegungsstopps» (Thread «Karte speichern in der Live-Karte reparieren»)

## Was ist neu
- «Karte speichern» in «Bereit für unterwegs?» öffnet das Fenster jetzt gleich unter seiner Zeile und scrollt es ins Bild. Vorher stand es am Kartenende unter den Zeilen «Mit OsmAnd fahren» und «An den Edge schicken», also ausserhalb des Bildschirms: der Tipp schien nichts zu tun.
- Die Stopps entlang der Strecke laden jetzt von selbst, sobald die Live-Seite mit Route offen ist, nicht erst nach «Ausfahrt starten».
- «Rast» ohne Ort: der Knopf «Stopps entlang der Strecke laden» und der Grund (z. B. OpenStreetMap ausgelastet) stehen gleich in der Karte. Vorher stand dort nur «Lade die Stopps…», der Knopf lag weit unten.

## Was fällt weg oder rutscht tiefer
- nichts. Das Fenster der Karte sitzt nur weiter oben.

## Selbst entschieden
- Ursache der beiden Funde ist dieselbe Art von Fehler: die Handlung hatte keine sichtbare Rückmeldung am Ort des Tipps. Ich habe nur das behoben, nicht den Ablauf umgebaut.
- Die gespeicherten Orte aus «Karte speichern» (Offline-Orte) und die Stopps der Live-Seite sind zwei getrennte Speicher; ich habe sie nicht zusammengelegt (Daten, braucht Noahs Ja). Vorschlag nachher.
- Selbsterklärend: keine neue Zeile über dem Inhalt, kein neuer Text ausser dem Knopf in der leeren Rast-Karte.

## Entscheide
- keine

## Stand im Plan
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Live-Seite einer Tour mit Route öffnen, in «Bereit für unterwegs?» «Karte speichern» tippen: das Fenster öffnet sich direkt darunter.
2. Fahrt starten, «Rast suchen» tippen: Orte erscheinen, oder der Knopf «Stopps entlang der Strecke laden» steht in der Karte.
