# Nacht-Rundgang 28.12.: Sendungsnamen der Radio-Seite sind keine unübersetzten Texte

PR #2712 · 28.12.2026 · Auftrag: Koordinator und Bündler (Nacht-Rundgang rot, Lauf 52192921439), Noahs Regel «Reparatur von main geht vor»

## Was ist neu
- Der Nacht-Rundgang meldete «englisch: Focus» auf `#/hoeren?tab=radio` (Handy und Computer). «Focus» ist der Name einer SRF-Sendung (PR 2621, «Radio › Sendungen nachhören»; die Namen der Sendungen sind ihre eigenen und werden nicht übersetzt) und zugleich ein englischer Schlüssel der App («Focus» = «Fokus»). `untranslated()` in `tests/e2e/gesamttest/lib.js` nimmt jetzt die Namen aus `SENDUNGEN` und `FROMS` (`src/lib/hoeren/radio-sendungen.js`) aus, so wie schon die Dienstnamen der Links. Die Liste kommt aus der App, keine eigene Liste im Test.
- Die App bleibt unverändert.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Beweis: eine Wegwerf-Probe auf der Radio-Seite meldet ohne die Änderung `["Focus"]`, mit der Änderung `[]`.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: der nächste Nacht-Rundgang zeigt «walk (phone)» und «walk (desktop)» grün.
