# Test «Anpassen» hängt nicht mehr am Datum

PR siehe Titel · 01.12.2026 · Auftrag: Bündler (main rot seit dem Pages-Bau nach PR 1950); Thread «Packen nach Taschen am Bike ausbauen»

Nichts Sichtbares geändert, nur ein Test.

## Was ist neu
- `tests/anpassen.test.js`, «without a choice a place opens as before»: der Test setzt die Uhr auf einen festen Tag im Juni. Vorher las die App (`seasonTabs` in `src/lib/nav.js`: von Dezember bis April steht «Skitouren» weiter vorn) das heutige Datum; seit dem 1. Dezember um 00:00 war der Test rot, auf main und auf jedem Stand davor (lokal geprüft auf d40be3a, c5e53ee), die CI davor war vor Mitternacht grün. Der Pages-Bau von main (d08cc5c, PR 1950) scheiterte deshalb in `npm test`.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Die App bleibt, wie sie ist: im Winter steht «Skitouren» weiter vorn, so wollte es Noah (22.10.2026 «1a»). Nur der Test misst jetzt an einem festen Tag.
- Der ganze Unit-Lauf auf main ist sonst grün (11 833 von 11 836; die 3 anderen sind übersprungen oder die Testordner-Prüfung wegen lokaler Hilfsdateien).
- Eine Zeile auf `docs/wackelliste.md` (Ursache: Datum).

## Entscheide
- Keine.

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.
