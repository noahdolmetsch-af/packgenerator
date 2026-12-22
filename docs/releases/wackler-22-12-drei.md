# Drei Wackler vom Bündler: Yoga, tote Knöpfe, Brunnen-Suche

PR 2634 · 22.12.2026 · Auftrag: Koordinator (Bündler meldet einmal gewackelt: tote-knoepfe, training-im-flow-start, routepois.spec.js:124)

## Was ist neu
- `training-im-flow-start.spec.js:57` («a long press picks the place: Yoga at home», Handy): nach dem Schliessen des Fensters wartet der Test, bis `history.state.pgDialog` leer ist, bevor er zu `#/flow/goals` wechselt. Sonst macht der Zurück-Schritt des schliessenden Fensters den Wechsel rückgängig, die Seite bleibt auf «Heute abhaken» (Fehlerbild «element(s) not found» bei `li[data-row="yoga"] .st`). Nachgestellt: 1 von 10 rot unter 6 Prozessen.
- `routepois.spec.js:124` (Brunnen-Suche fragt später nochmals, Handy): der Test wartete zuerst darauf, dass die Zeile «kein Stück ohne Antwort» weg ist. Das ist wahr, bevor die Karte nach dem Neuladen gezeichnet ist; die Zählung der Anfragen war dann noch 0. Jetzt zuerst die Liste (3 Einträge aus der gespeicherten Antwort), dann «Zeile weg». Nachgestellt (1 von 12 rot) mit einer Wegwerf-Kopie, die Zeitstempel der Anfragen ausgab: Zeile weg 113 ms nach dem Neuladen, 0 Anfragen.
- `tote-knoepfe.spec.js:63` («a button scrolled into view is never under the head …», Handy): in einem PR-Lauf war «Was du hier tun kannst» einmal verdeckt. Die Seite zeichnet untere Teile nach dem ersten Knopf; jetzt wartet der Test, bis die Höhe 10 Bilder stillsteht, und zählt einen Knopf erst als verdeckt, wenn er auch nach 2 s verdeckt bleibt (ein wirklich verdeckter Knopf bleibt verdeckt). Lokal nicht auslösbar (10 von 10 grün vorher); Ursache aus Fehlermeldung und Seitenaufbau, nicht gemessen.
- Beweis: je 20 Läufe unter 6 Prozessen mit allen drei Fixes, 60 von 60 grün.

## Was fällt weg oder rutscht tiefer
- nichts (nur Tests, keine App-Änderung)

## Selbst entschieden
- Die Wackelliste führt der Tests-Thread: Yoga und routepois als «stabil» (Fix mit Nachstellung), tote-knoepfe als «beobachten» (Fix nach Theorie).

## Entscheide
- nichts

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge)
1. Die drei Specs laufen im PR und in der Nacht grün.
