# Wetter nach dem Monat, bis die Vorhersage da ist

PR folgt · 21.12.2026 · Auftrag: Noah «einverstanden mit allem 1-5», Antwort «a» auf die Karte zu 3.5 (Thread «Ganze Tour-Reise live durchklicken»)

## Was ist neu
- Hat eine Velotour noch keine Vorhersage (zu weit voraus, kein Ort, offline) und hast du kein Wetter gewählt, gilt das übliche Wetter ihres Monats (`src/lib/pack/monatswetter.js`, nächster Wetter-Chip, trockene Annahme). Unter den Wetter-Chips steht «Nach dem Monat. Wird genauer, sobald die Vorhersage da ist.»
- Sobald die Vorhersage da ist, ersetzt sie die Monatswerte; eine Wahl von Hand (`wxTouched`) bleibt immer.

## Was fällt weg oder rutscht tiefer
- Die Stufe «Ohne Wetter» als Anfangszustand einer Velotour mit Datum.

## Selbst entschieden
- Selbsterklärend: ja, die Zeile sagt, woher das Wetter kommt; überladen: nein, keine neue Karte; schlechter: nein, ein Tipp auf «Ohne Wetter» geht wie bisher.
- Der Monat setzt `wx` mit `wxFrom: 'month'` (nicht fest: die Vorhersage ersetzt es). Neues Feld-Wert, keine neue Tabelle; Backup-Kopie-Test: ein Eintrag mit `wxFrom: 'month'` ist für die App wie `'last'`.

## Entscheide (eigene Datei `docs/decisions/klicktest-paket4c.md`)
- 21.12.2026: Wetter nach dem Monat (Noah «a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Klicktest Tour-Reise: Paket 4, 3.5.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Velotour für ein Datum im Dezember weit voraus planen: unter den Wetter-Chips steht «Nach dem Monat …».
2. Wetter von Hand wählen: bleibt.
