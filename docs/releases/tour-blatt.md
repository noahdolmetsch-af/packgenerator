# Tour-Blatt: sechs Kennzahlen oben bei jeder Tour

PR folgt · 22.12.2026 · Auftrag: Noah 22.12.2026 «a Ja, wie bei den Skitouren», Thread «Beste Tourenplanung aller Welten skizzieren»

## Was ist neu
- Auf der Seite einer Tour (Touren › Tourenvorschläge, Tour antippen) steht unter der Karte eine Zeile mit sechs Kennzahlen: Länge, Anstieg, Zeit, Singletrail, Kondition und das Wetter von heute. Ist heute kein guter Tag, steht darunter der beste Tag der nächsten Tage.
- Die Chips darunter zeigen nur noch die Technik (und «OpenStreetMap», wenn die Tour von dort kommt). Die Kondition ist nach oben gewandert.

## Was fällt weg oder rutscht tiefer
- Der Chip «Kondition» rutscht in die Zeile der Zahlen. Sonst nichts.

## Selbst entschieden
- Keine neue Karte, kein neuer Block: die bestehende Zeile `data-vs-facts` wird um zwei Felder länger (Content first).
- Das Wetter-Feld erscheint erst, wenn das Wetter geladen ist (kein leeres Feld, keine Wartezeit).
- Prüfung (Block 1): erklärt sich selbst, ja; nichts überladen, ja (zwei Felder, gleiche Schrift); nichts schlechter, ja (die Chips werden kürzer).

## Entscheide
- Noah 22.12.2026: Tour-Blatt «a Ja, wie bei den Skitouren» (`docs/decisions/tour-blatt.md`).
