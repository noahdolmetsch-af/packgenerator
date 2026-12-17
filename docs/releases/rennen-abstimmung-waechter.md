# Wächter: die Rennen-Reiter stimmen überein

Auftrag: Noah 14.12.2026 («1-5a», Rennen-Seiten aufeinander abstimmen), Paket 4. Thread «Routenbuch für das Hope1000 erstellen».

## Was ist neu
- Nur ein Test (kein App-Code): ein Wächter prüft, dass alle Reiter eines Rennens den Starttag aus der einen Quelle lesen. Verschiebt man Start und Tage um eine Woche, sagen alle zehn Reiter dasselbe, und die Reiter mit Daten nennen den neuen Tag.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Der Test liegt im Bereich «Rennen» und läuft mit den übrigen Rennen-Tests; er nutzt das Muster-Rennen mit erfundenen Daten.

## Entscheide (eigene Datei `docs/decisions/rennen-abstimmung-waechter.md`)
- 14.12.2026: Noah «1-5a».

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert. Damit sind die vier Pakete zu «Rennen-Seiten aufeinander abstimmen» fertig.

## Prüfschritte (nach dem Merge)
1. Der Test `rennen-abstimmung-waechter` läuft in der Prüfung grün; er verändert nichts an der Seite.
