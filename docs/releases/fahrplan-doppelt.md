# Reparatur: Tourseite bricht bei gleichen Abfahrtszeiten nicht ab

PR folgt · 20.12.2026 · Auftrag: Reparatur (Noah: «fehler bleibt», Route 332 zeigte «Hier ist etwas schiefgelaufen»), Thread «Beste Tourenplanung aller Welten skizzieren»

## Was ist neu
- Der Fahrplan auf der Tourseite (Karte «Anreise mit dem Zug») nummerierte seine Verbindungen nach der Abfahrtszeit. Nannte der Fahrplan zwei Verbindungen zur gleichen Minute, brach die ganze Seite ab (Svelte-Fehler `each_key_duplicate`). Jetzt trägt jede Zeile ihre Nummer mit; die gleiche Reparatur steht bei der Liste der Haltestellen. Die Seite zeigt alle Verbindungen.
- Der Fehler hatte mit «Weitere Stimmen» nichts zu tun: er stand schon vorher in der App und zeigte sich bei Route 332, weil der Fahrplan an diesem Tag mit dem Heimbahnhof zwei gleiche Zeiten lieferte.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Reparatur ohne Bilder: am Aussehen ändert sich nichts (Regel: Reparaturen sofort).
- Prüfung (Block 1): nichts ändert sich sichtbar ausser dass die Seite wieder lädt.

## Entscheide
- Noah 20.12.2026: Reparaturen haben Vorrang; der Thread macht sofort weiter.
