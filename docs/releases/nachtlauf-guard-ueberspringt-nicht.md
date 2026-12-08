# Nachtlauf: ein abgewiesener Start sperrt den nächsten nicht mehr

Auftrag: Reparatur mit Vorrang (Nachtlauf grün machen). Am 07.12. lief kein einziger gezählter Nachtlauf, obwohl die geplanten Starts da waren.

## Was ist neu
- `.github/workflows/volle-pruefung.yml`, Job «guard»: Ein geplanter Start läuft nur, wenn in den letzten 10 Stunden kein anderer Lauf gestartet ist. Bisher zählte dabei auch ein Lauf, den der Wächter selbst abgewiesen hatte (alle Jobs übersprungen). So sperrte der Lauf von Hand um 09:35 den Start um 16:21 (abgewiesen), und dieser abgewiesene Start sperrte den Start um 20:16 (abgewiesen): die Nacht lief nie. Jetzt zählt nur ein Lauf, in dem der Job «e2e-part» wirklich gestartet wurde oder noch läuft. Mit der neuen Regel wäre der Start um 20:16 durchgelaufen (der Lauf von Hand lag 10 Stunden und 41 Minuten zurück).
- Die Zählung wurde gegen die echten Läufe der letzten 24 Stunden geprüft: sie zählt den Lauf von Hand und keinen der beiden abgewiesenen.

## Was fällt weg oder rutscht tiefer
- nichts. Der Schutz «die Nacht läuft nie zweimal» bleibt: ein echter Lauf in den letzten 10 Stunden weist weiter ab.

## Selbst entschieden
- Nur die Zählung im Wächter geändert, keine Zeiten und keine Tests.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: beim nächsten geplanten Start nach einem abgewiesenen Start läuft die Nacht trotzdem durch.
