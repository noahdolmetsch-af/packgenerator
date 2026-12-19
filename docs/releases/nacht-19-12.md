# Nacht 18./19.12.: zwei rote Stellen behoben (Tourenvorschläge-Zeile in «Ausprobieren», Hilfe-Wächter auf Material)

PR 2486 · Auftrag: Nachtlauf mit Vorrang wie eine Reparatur von main (Block 7). Lauf 50418323156 auf 677a055 (schedule): 31 von 34 Teilen grün, der Gesamttest ganz grün (die Reparatur vom Vortag, PR 2462, wirkt). Rot: «Ausprobieren» (Computer 1, Handy 1) und `hilfe-waechter.spec.js` (Computer 3). Kein Test wird gelockert, kein festes Warten, keine Frist verlängert.

## Was ist neu
- **«Ausprobieren», Zeile 0.1760.0 «New orders: longest tour …» («nothing lit on /trips/vorschlaege»):** Eine frühere Zeile im selben Teil (`skitour-reparaturen`, `skitour-tempo-steil`: «Trips › Tour suggestions › Ski touring», Adresse `#/trips/vorschlaege/ski`) lässt die Seite die Skiseite merken (so ist es gewollt: «die Wahl bleibt»). Die Liste «Sortieren nach» (`[data-vs-sort]`) gibt es nur auf der Mountainbike-Seite; die Zeile traf in der vollen Nacht auf die Skiseite. Die Zeile tippt jetzt zuerst den Knopf «Mountainbike» (`[data-vs-sport-btn="mtb"]`), dann leuchtet die Sortierliste, wie ein Mensch es täte. Nachgestellt: die Zeilen 0.1760 bis 0.1769 zusammen in einem Teil (vorher rot, nachher grün, Handy und Computer).
- **Hilfe-Wächter, `#/gear` am Computer («ABSATZ»):** PR 2474 («Material: fünf Fehler aus dem Klicktest») hat der leeren rechten Spalte («Teil antippen · Rechts erscheint …») einen zweiten Satz gegeben; der Absatz war 161 Zeichen lang, die Grenze ist 160. Der deutsche Satz ist kürzer: «Ein Tipp öffnet es zum Ändern, danach bleibt es rechts.» (158 Zeichen, gleiche Aussage). Der Wächter läuft grün (4,0 Min, Computer); keine Ausnahme in `ABSATZ_OFFEN`.

## Was fällt weg oder rutscht tiefer
- nichts (der englische Text und die Bedeutung bleiben, nur die deutsche Fassung ist kürzer)

## Selbst entschieden
- Die Sortierzeile bekommt den Schritt «Mountainbike» statt `where:`: die Stelle gibt es, man muss nur auf der richtigen Seite stehen.
- Der Satz auf Material ist ein deutscher Text einer fertigen Änderung (PR 2474); gekürzt statt in die Ausnahmeliste: der Wächter soll die Länge weiter prüfen.
- Keine sichtbare Änderung ausser einem etwas kürzeren Satz in der leeren rechten Spalte von Material am Computer; deshalb keine Bilder.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: die nächste Nacht zeigt «ausprobieren» und `hilfe-waechter.spec.js` grün.
