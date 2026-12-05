# Nachtlauf-Funde 3 und 6: Monatskachel und Name im Gruss

05.12.2026 · Auftrag: Koordinator, Funde 3 und 6 des Nachtlaufs vom 05.12.2026 (`notes/nachtlauf-2026-12-05/befunde.md`); Thread «Wie geht's + Datenanalyse»

## Was ist neu
- **Fund 3, Zahlen-Wächter «Velo in diesem Monat»:** Ursache war der Test, nicht die Zahl. Die Kachel «Velo in diesem Monat» auf Heute (`MonthTile.svelte`) liest ihre Fahrten aus drei Quellen (Strava, Kilometerbuch, Dateien) und zeigt kurz 0, bis alle geantwortet haben; der Test las genau in dieser Zeit. Die Kachel trägt jetzt `data-month-ready`, sobald alle drei Quellen geantwortet haben, und der Test wartet darauf. Der Test wird nicht lockerer: er liest danach dieselbe Zahl und vergleicht sie wie vorher.
- **Fund 6, Gruss mit Namen (`hg1:76`):** echter Fehler in Ich › Darstellung (`NameSection.svelte`). Kommt der gespeicherte Name spät aus der Datenbank (langsamer Start), überschrieb er einen schon getippten Namen, der Name fehlte danach im Gruss. Jetzt gewinnt, was getippt wurde.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Kein Eintrag in «Was ist neu»: der Fehler im Namensfeld trat nur bei sehr langsamem Start auf, sonst ist nichts Sichtbares geändert.
- Kein Datenformat geändert, kein Backup nötig.
- Die Reparatur sitzt im App-Code, nicht im Test: ein Test, der auf eine Zwischenzahl wartet, darf das nur über ein Zeichen der Seite tun («bereit»), nie über eine längere Wartezeit.

## Entscheide
- keine neuen

## Stand im Plan
- Nachtlauf 05.12.: Funde 3 und 6 behoben; die übrigen Funde haben ihre eigenen Besitzer.
