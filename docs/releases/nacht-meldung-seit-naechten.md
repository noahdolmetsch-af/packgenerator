# Nacht-Meldung: «Seit N Nächten nicht grün» und Vorrang für den Nachtlauf

Auftrag: Noah «1a 2a 3a» 05.12.2026 (Nachtlauf wieder grün machen, Thread «Wackel-Tests zuverlässig machen»). Nichts Sichtbares in der App geändert, nur Prüfung und Regel.

## Was ist neu
- `scripts/nacht-meldung.mjs`: In einer roten Nacht steht in der Meldung eine feste Zeile: «Erste rote Nacht.» oder «Seit N Nächten nicht grün.». Der Anfang der roten Reihe steht versteckt im Text des Issues («Nacht-Meldung», `<!-- rot-seit: SEKUNDEN -->`); `volle-pruefung.yml` liest ihn vor dem Schreiben zurück und schreibt ihn mit. Eine grüne Nacht schreibt keine Zeile und keine Marke, die Reihe endet damit.
- `docs/regeln.md` (Block 7, Nachtlauf): Regel «Nachtlauf mit Vorrang» (wie eine Reparatur von main, Test für Test, nie lockern; Plätze mit dem Bündler; der schnellere Nachtest erst, wenn der Nachtlauf grün ist; die Zeile nennt der 08:00-Rundgang Noah).
- `tests/nacht-meldung.test.js`: vier neue Fälle.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Der Zähler beginnt mit der ersten roten Nacht nach dem Merge (kein Rückwärtszählen aus dem Verlauf). Wer ihn früher beginnen lassen will, trägt `<!-- rot-seit: SEKUNDEN -->` von Hand in den Text des Issues «Nacht-Meldung» ein.
- Gezählt wird in ganzen 24 Stunden seit der ersten roten Nacht, damit ein zweiter Lauf in derselben Nacht nicht doppelt zählt.

## Entscheide (für decisions.md)
- Noah «1a 2a 3a» 05.12.2026: Nachtlauf mit Vorrang, schneller Nachtest erst bei Grün, feste Zeile in der Morgenmeldung.

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts Sichtbares geändert. In der nächsten roten Nacht steht im Issue «Nacht-Meldung» «Erste rote Nacht.» und danach «Seit 2 Nächten nicht grün.».
