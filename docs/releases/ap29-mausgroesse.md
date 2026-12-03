# Neu in den letzten Updates: Test fragt die Mausgrösse statt 44 px

Auftrag: Bündler 03.12. (ap29.spec.js «Neu in den letzten Updates» am Computer rot auf main, Zeile «Ältere Updates» 36 statt 44 px hoch). Nichts Sichtbares geändert, nur Test.

## Was ist neu
- `tests/e2e/ap29.spec.js`: Die Zeilen der Versionsbereiche unter «Ältere Updates» müssen so hoch sein wie `--tap`. Das sind 44 px auf Touch und seit «App schöner» Paket 4 (Mausmodus, Noah «1-5a» 01.12.2026) 36 px am Computer mit Maus. Der Test schrieb noch 44 fest; er fragt jetzt wie die anderen Computer-Tests `tapMin(page)` (`tests/e2e/tapmin.js`).
- Die Grenze wird nicht tiefer gelegt: Am Handy bleibt sie 44 px, am Computer ist es der Wert, den die App selbst für die Maus festlegt.
- 8 von 8 grün (4 Handy, 4 Computer) auf main efc29d9.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur diese Zeile geändert. Weitere Tests mit fest geschriebenen 44 px (zum Beispiel a11y, abnahme044, tippflaechen) habe ich nicht angefasst: ob sie am Computer rot sind, zeigt der nächste Lauf; sie werden dann je einzeln auf `tapMin` umgestellt.

## Entscheide (für decisions.md)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts Sichtbares geändert, nur Test.
