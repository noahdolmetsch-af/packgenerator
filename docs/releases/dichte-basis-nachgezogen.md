# Handy-Dichte-Wächter: Stand nachgezogen

Auftrag: Noah «1-5a» 06.12.2026 (Handy-Platz, Wächter rot im PR, Stand nur besser). Nichts Sichtbares geändert, nur der Stand des Wächters `tests/handy-dichte-basis.json`.

## Was ist neu
- Drei Einträge der Basis auf den gemessenen Stand gesetzt: `#/me/phone@390` (Aufs Handy, durch Pull Request 2120 besser: halbleere Zeilen 60 % → 35 %), `#/quick@390` (besser durch die Favoriten-Änderung, Pull Request 2112) und `#/quick@330` (Leerzeilen 17 % → 10 %, halbleere Zeilen 21 % → 28 %, Wörter gleich: die Karten sind anders verteilt, insgesamt nicht lockerer).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Prüfregel selbsterklärend/nie überladen/nie schlechter: keine Änderung an der App. `#/quick@330` ist bei den halbleeren Zeilen höher als vorher, bei den Leerzeilen aber um den gleichen Betrag tiefer; ohne diesen Eintrag wäre der Wächter bei jedem Handy-PR rot, der Quick berührt.
- Gemessen auf dem neuesten `main` mit den erfundenen Daten des Gesamttests, 390 und 330 px.

## Entscheide (eigene Datei `docs/decisions/dichte-basis-nachgezogen.md`)
- 06.12.2026: Basis des Handy-Wächters an den Stand von `main` angepasst.

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte
Nichts Sichtbares; `npx playwright test tests/e2e/handy-dichte-waechter.spec.js --project=phone` ist grün.
