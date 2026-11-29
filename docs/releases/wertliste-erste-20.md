# Wertliste: zuerst 20 Zeilen

PR #<Nummer> · 29.11.2026 · Auftrag: Noah «b» (impeccable F-12, täglicher Test; Thread «Packen nach Taschen am Bike ausbauen»)

## Was ist neu
- `#/gear/wertliste` zeigt zuerst die ersten 20 Zeilen. Darunter steht «Alle 608 zeigen»; ein Tipp öffnet den Rest, «Nur die ersten 20 zeigen» schliesst ihn wieder. Die Seite war mit 608 Einträgen am Handy 112 000 px lang.
- Die Summe oben, die Filter («Velos», «Material», «Nur über CHF 50», «Ohne Preis») und das PDF zählen weiter alle Zeilen, nicht nur die gezeigten.
- Die Häkchen vor den Zeilen sehen aus wie die Häkchen der App (Markenfarbe) statt der blauen Standard-Häkchen des Browsers.

## Was fällt weg oder rutscht tiefer
- nichts fällt weg. Zeilen ab der 21. stehen hinter «Alle n zeigen».

## Selbst entschieden
- Ein Rest von höchstens 5 Zeilen bekommt keinen Knopf: die Liste zeigt dann alles.
- «Ohne Preis zuerst» (Vorschlag im Bericht) ist nicht gebaut: der Filter «Ohne Preis» gibt es schon.
- Die Datums- und Preisfelder bleiben, wie sie sind (nur 20 Zeilen zeigen sie jetzt gleichzeitig).
- Daten: nichts gespeichert, kein neues Feld, kein Dexie-Schema, kein neues Backup-Format; getestet auch mit der Kopie eines Backups.
- Wächter: `tests/e2e/wertliste-erste-20.spec.js`.

## Entscheide (eigene Datei `docs/decisions/wertliste-erste-20.md`)
- 29.11.2026: Wertliste zeigt zuerst 20 Zeilen (Noah «b», impeccable F-12)

## Stand im Plan (roadmap.md / vorhaben.md)
- impeccable F-12 (Wertliste als Riesenseite) gebaut

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Material › Wertliste öffnen: 20 Zeilen stehen da, darunter «Alle … zeigen».
2. Tippen: die ganze Liste erscheint; «Nur die ersten 20 zeigen» schliesst sie. Die Summe oben ändert sich nicht.
3. «Make PDF» / «PDF erstellen»: das PDF enthält alle Zeilen.
