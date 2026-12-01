# Packen lernt: der Test wählt die Reise sicher

PR #PRNR · 01.12.2026 · Auftrag: Noah «5a» (die «beobachten»-Einträge der Wackelliste der Reihe nach abarbeiten)

## Was ist neu
- Nichts Sichtbares geändert, nur Tests: `tests/e2e/packlernt.spec.js` setzt die gewählte Reise (`pack.currentTrip`) jetzt auf der Seite selbst und lädt dann neu (Hilfe `openPack`), statt mit einem Startskript, das bei einem Wechsel nur des Hashs nie lief. Das war die Ursache des Rots in PR 1956 und PR 1958 (Teil 3).
- Lokal am Handy und am Computer: 4 von 4 grün.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Keine Entscheidungsdatei und kein Neuigkeiten-Eintrag: keine neue Regel, keine App-Änderung.
- Die Zeile in `docs/wackelliste.md` trägt die PR-Nummer erst, wenn sie feststeht.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
