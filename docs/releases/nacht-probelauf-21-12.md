# Nachtlauf-Probe 21.12.: sechs Tests nach «Klicktest Tour-Reise Paket 1» nachgeführt

PR 2610 · Auftrag: Probelauf von Hand (Lauf 50883958820) nach dem Umbau «App einmal bauen» (PR 2591). Reparatur wie bei main (Block 7). Kein Test wird gelockert, kein festes Warten, keine Frist verlängert.

## Was ist neu
- Der Probelauf zeigt: der Job «build» läuft, alle Teile finden den gemeinsamen Bau (kein «Timed out waiting … config.webServer»); die Rots sind echte Tests, die von PR «Klicktest Tour-Reise Paket 1» (21.12.) nicht mitgezogen wurden.
- **Tagestour-Knopf:** der grosse Knopf der Tagestour heisst nicht mehr «Alles einpacken, los», er führt (wie bei jeder Tour) auf den nächsten Schritt; «Alles in einem Tipp» ist ein kleiner Link `[data-pack-all]`. Nachgeführt: `ablauf-nachdertour.spec.js:29`, `pruefaelle-packliste.spec.js` (PF16 und Scenario 1: erst `[data-pack-all]`, dann der grosse Knopf, der Klick wird mitgezählt), `preparation.spec.js:8` (Knopftext jetzt «Weiter mit Körper», der nächste Schritt der Tour), `design-capture.spec.js:6` (wartet auf `.trip-band .go`, was auch immer da steht).
- **Weiter-Zeile:** eine Fahrt unter 1 km und älter als eine Stunde gilt als vergessen und fehlt in der Zeile auf Heute. `weiter-wo-du-warst.spec.js:68` legt die laufende Fahrt jetzt mit 12 km an; die vergessene Fahrt prüft weiter `tests/offenefahrt.test.js`.
- **Wackelliste:** `zurueck-faltung.spec.js:13` und `packenstrom.spec.js:49` (je einmal rot im Probelauf, Retry grün, lokal nicht nachstellbar) als «beobachten».

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur Tests; die App ändert sich nicht. Der Wechsel des Knopfes war Noahs Entscheid («einverstanden» 21.12.2026, `docs/decisions/klicktest-paket1.md`).
- Lokal alle sechs Tests grün (Handy und Computer, frischer Bau von main).
- Keine sichtbare Änderung, deshalb keine Bilder.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: die nächste Nacht zeigt die Tests grün.
