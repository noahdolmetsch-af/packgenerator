# Entscheiden bei den Tourenvorschlägen leichter gemacht

PR folgt · 21.12.2026 · Auftrag: Noah «einverstanden mit allem 1-5» (Thread «Ganze Tour-Reise live durchklicken»)

## Was ist neu
- Jede Tourenkarte zeigt eine kleine Karte und ein Höhenprofil neben dem Namen (Funde 2.3).
- «Warum dieser Vorschlag?» steht über den Werkzeugen statt weit unten (2.6); «Wo schlafen» erscheint nur bei Touren von zwei Tagen oder mehr als 8 Stunden.
- Das Kondition-Schild ist nur rot, wenn die Tour für dich schwerer ist als üblich; «Nur schwere Touren» sagt, warum es damit beginnt (2.2).
- Lange, gleichmässige Anstiege zählen ab 3 %, wenn keine Strecke 4 % erreicht; die Liste sagt es (2.7).
- Das Tageslicht-Fenster nimmt den örtlichen Sonnenuntergang (2.8).

## Was fällt weg oder rutscht tiefer
- «Wo schlafen» fällt bei kurzen Tagestouren weg. «Warum dieser Vorschlag?» rutscht nach oben, die Werkzeuge darunter.

## Selbst entschieden
- Selbsterklärend: ja, die Karte zeigt die Form der Tour sofort; überladen: nein, die Karte ist 84 × 72 px gross und ersetzt kein Feld; schlechter: nein, nichts fällt weg, was man brauchte.
- Die Werkzeuge hinter «Mehr zur Tour» einzuklappen habe ich nicht gebaut: sie sind schon einzeln eingeklappt (CardFold).
- Schwelle «Anstieg ab 3 %» und «über 8 Stunden» sind meine Wahl.
- Keine Datenänderung.

## Entscheide (eigene Datei `docs/decisions/klicktest-paket2.md`)
- 21.12.2026: Entscheiden leichter (Noah «einverstanden mit allem 1-5»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Klicktest Tour-Reise: Paket 2 von 5.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tourenvorschläge: jede Karte zeigt Karte und Höhenprofil.
2. Eine kurze Tagestour öffnen: «Wo schlafen» fehlt; eine Tour von zwei Tagen zeigt es.
3. Eine Tour mit nur sanften Anstiegen: «Anstiege» sagt, dass die Liste bei 3 % beginnt.
