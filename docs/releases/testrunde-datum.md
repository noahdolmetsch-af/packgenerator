# Testrunden-Test mit heutigem Datum statt festem Tag

PR (offen) · 01.12.2026 · Auftrag: Bündler «PLATZ sofort für die testrunde.spec-Reparatur» (Thread «Alle Releases mit Testanleitung auflisten»)

Nichts Sichtbares geändert, nur ein Test repariert: `tests/e2e/testrunde.spec.js` täuschte ein Update mit dem festen Tag 23.11.2026 vor. Die App zeigt eine Update-Meldung nur 7 Tage lang, deshalb wären drei Testrunden-Tests ab dem 30.11. rot geworden (und main mit ihnen).

## Was ist neu
- **`tests/e2e/testrunde.spec.js`:** das vorgetäuschte Update trägt jetzt das heutige Datum, damit es nie «alt» wird.
- Geprüft: `testrunde`, `neu-seit-karte`, `neu-fenster` und `au` (Phone) laufen grün (16 Tests).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Keine News-Datei: nichts Sichtbares.
- Kein fester Tag mehr in e2e-Tests, die eine Update-Meldung vortäuschen (Lehre: die Meldung gilt nur 7 Tage).

## Entscheide
- Keine neue Entscheidung (Reparatur).

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert
