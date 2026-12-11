# «Noch nie probiert» statt «Heute entdecken»

Auftrag: Noah 05.12.2026 18:39 «kachel auf heute mit ungenutzten funktionen» mit Knopf «Andere»; Antwort «1-5a, 4b». Neu gebaut am 10.12.2026 (der erste Zweig ging verloren).

## Was ist neu
- Die Zeile «Heute entdecken» unter den Chips ist jetzt die Kachel «Noch nie probiert» und zeigt nur Funktionen, die du noch nie geöffnet hast, mit dem Grund («Du hast es noch nie geöffnet.» oder «Passt zu …»).
- Die Auswahl kommt aus der ganzen App, was zu deinem Moment passt, zuerst (die Lieblingsfunktionen davor); neue Funktionen tauchen von selbst auf.
- «Andere» zeigt sofort die nächste Funktion und merkt sich nichts (nach dem Neuladen kommt wieder die erste).

## Was fällt weg oder rutscht tiefer
- Der fast erreichte Stern, der Rückblick zur letzten Tour, «Neu gelernt» und die Neuheiten stehen nicht mehr auf der Kachel, sondern nur noch in «Mehr Ideen».
- Die Kachel zeigt keine Idee mehr, wenn du alle Funktionen schon geöffnet hast oder alle weggeschickt sind.

## Selbst entschieden
- Die Kachel bleibt an ihrer Stelle (die Reihenfolge von Heute gehört dem Design-Thread).
- Selbsterklärend: dieselbe Kachel, ein Wort («Noch nie probiert») sagt, was sie zeigt; ein Knopf mehr («Andere»), dafür weniger Sorten Ideen. Am Handy rutscht «Nicht jetzt» wegen der vier Links in eine zweite Zeile.
- Der englische Schlüssel heisst «Never tried|ideas», weil «Never tried» schon ein anderer Text ist (Was ist neu).

## Entscheide
- `docs/decisions/noch-nie-probiert.md`

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute öffnen, unter den Chips steht die Kachel «Noch nie probiert» mit einer Funktion und ihrem Grund.
2. «Andere» antippen: die nächste Funktion kommt sofort; nach dem Neuladen ist wieder die erste da.
3. «Mehr Ideen» antippen: Stern, Rückblick, Neu gelernt und Neuheiten stehen dort.
