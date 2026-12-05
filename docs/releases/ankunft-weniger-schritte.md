# Ankunfts-Test: weniger Schritte, gleiche Geschwindigkeit

Auftrag: Noah 05.12.2026 «1a 2a 3a» (Nachtlauf wieder grün machen, Thread «Wackel-Tests zuverlässig machen»). Nichts Sichtbares geändert, nur Test.

## Was ist neu
- `tests/e2e/ankunft.spec.js` («Live map: at the end of the route the arrival report shows …»): Der Test fährt die Linie dreimal ab (vor, zurück, vor) mit je 120 Punkten und wartet nach jedem 100 ms. Das waren gut 70 s am Computer allein für die Schleife; auf der belasteten Nachtmaschine ging er über die 90 s (Nachtlauf 05.12., Browsertests Computer Teil 1, beide Versuche, 1,5 und 1,6 Minuten). Jetzt 30 Punkte je Durchgang, alle 10 Minuten statt alle 2,5 Minuten: Das Tempo ist gleich (sonst lehnt die App die Sprünge ab; ein erster Versuch mit nur halb so vielen Punkten und gleichem Zeitabstand fiel durch), die Wartezeiten sind ein Viertel.
- Vorher 72 s (allein) und 1,4 Minuten (6 parallele Läufer) am Computer; nachher 41–51 s bei 6 parallelen Läufern, 6 von 6 grün (Handy und Computer).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die Frist von 90 s bleibt; es wird weniger getan, nicht länger gewartet. Die feste Pause von 100 ms je Punkt bleibt (altes `waitForTimeout`, kein neues).

## Entscheide (für decisions.md)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts Sichtbares geändert, nur Test.
