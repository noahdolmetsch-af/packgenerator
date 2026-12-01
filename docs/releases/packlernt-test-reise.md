# Packen lernt: der Test wählt die Reise sicher

PR #1970 · 01.12.2026 · Auftrag: Noah «5a» (die «beobachten»-Einträge der Wackelliste der Reihe nach abarbeiten)

## Was ist neu
- Nichts Sichtbares geändert, nur Tests: `tests/e2e/packlernt.spec.js` setzt die gewählte Reise (`pack.currentTrip`) jetzt auf der Seite selbst und lädt dann neu (Hilfe `openPack`), statt mit einem Startskript, das bei einem Wechsel nur des Hashs nie lief. Das war die Ursache des Rots in PR 1956 und PR 1958 (Teil 3).
- Lokal am Handy und am Computer: 4 von 4 grün.
- Dazu `tests/e2e/heute-gewohnheiten.spec.js`: das Fenster «Gewohnheiten» zeichnet die Liste nach jedem Tippen neu; der Test wartet jetzt nach jedem Hinzufügen und jedem Entfernen, bis die Zeile da oder weg ist, bevor er das Nächste antippt (in der Prüfung dieses Pull Requests war er zweimal hintereinander rot, «2 statt 3 Zeilen»). Lokal unter Last 12 von 12 grün (Handy und Computer).

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Keine Entscheidungsdatei und kein Neuigkeiten-Eintrag: keine neue Regel, keine App-Änderung.
- Dieser Test-Fix reist mit dem Pull Request «Nachtlauf absichern» mit, weil dessen Prüfung sonst wegen dieses Wacklers rot blieb.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
