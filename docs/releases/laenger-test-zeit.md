# Test «Länger gesessen» zeitfest gemacht

PR (Reparatur, nur Test) · 23.12.2026 · Auftrag: Noah «1a und c 2c 3b 4a 5a» (Thread «Länger meditiert automatisch erfassen»)

## Was ist neu
- Nichts in der App. Der Test `tests/e2e/meditation-laenger.spec.js` rechnete mit 3:25 Zusatzzeit, also 13:25 in allen. Das liegt nur 5 Sekunden vor der Rundung auf 14 Minuten; beim Live-Test auf der echten Seite verging zwischen Laden und Tipp etwas mehr Zeit, und zwei Fälle wurden rot, obwohl die App richtig rechnete. Jetzt sitzt die Testsitzung 2:00 nach dem Gong (12:00 in allen, 30 Sekunden von beiden Rundungskanten entfernt).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Eine Reparatur ohne Frage (Regel 3, Tests). Kein neuer Wackler auf der Wackelliste nötig: der Fehler trat nur auf, weil der Lauf langsamer war als in der Prüfung; die Ursache (zu knapp an der Rundung) ist behoben, nicht umgangen.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Keine, nur Test. Lokal gegen die echte Seite lief die ganze Datei auf Handy 390 und Computer 1440 grün (14 von 14).
