# Kürzere Sammlungsseiten im Gipfelbuch

PR (Nummer beim Öffnen) · 20.12.2026 · Auftrag: täglicher Design-Test 20.12.2026, Funde F-18 und F-19, von Noah freigegeben (Thread «Gipfelbuch zum Sammelalbum ausbauen»)

## Was ist neu
- Eine Sammlung zeigt zuerst höchstens sechs graue Plätze (vorher 24); darunter «Alle … offenen Orte zeigen» als ruhige Zeile (`ShowMore`). «Alle Viertausender» machte die Handy-Seite über 4000 px lang (bei 320 px über 8700 px).
- «Diese Liste ausblenden» und «… wieder zeigen» sind wieder ruhige, unterstrichene Zeilen. Der Stil `.link` stand nur in `Gipfelbuch.svelte` und griff in `AlbumSeite.svelte` nicht (Svelte-Stile gelten pro Datei).

## Was fällt weg oder rutscht tiefer
- Die Plätze 7 bis 24 einer langen Sammlung stehen erst nach einem Tipp auf «Alle … zeigen».

## Selbst entschieden
- Sechs Plätze (drei Reihen am Handy, eine bis zwei am Computer), wie im Vorschlag des Design-Tests.
- Selbsterklärend-Prüfung: (1) die Zeile sagt, wie viele Orte noch kommen; (2) weniger statt mehr auf der Seite; (3) nichts schlechter: alle Orte bleiben einen Tipp entfernt, «Ich war da» unverändert.

## Entscheide (eigene Datei `docs/decisions/gipfelbuch-albumseite-kurz.md`)
- 20.12.2026: Noah gibt F-18 und F-19 frei.

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Erreicht › Gipfelbuch › Sammlungen › «Alle Viertausender»: sechs graue Karten, dann «Alle … offenen Orte zeigen».
2. Antippen: alle offenen Orte erscheinen.
3. Darunter «Diese Liste ausblenden» als unterstrichene Zeile.
