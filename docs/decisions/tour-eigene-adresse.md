# Jede Tour öffnet ihre eigene Seite (Tour-Pfad, Erinnerungen, Notizen)

Noah 27.12.2026 17:36, Thread «Planungsseite zeigt falsche Tour reparieren» (zwei Handy-Bilder): «Wenn ich auf Anreise und Unterkunft von Gloria Rennplanung klicke, kommt die falsche Karte für eine andere Tour. Wir müssen sicherstellen, dass alle Rennen und Touren eine eigene Planungsseite haben mit Bezug zu aktuellen Daten.»

## Befund
- Der Tour-Pfad (`src/lib/tourpfad/stand.js`) führte fünf Planen-Zeilen (Ziel, Route, Wetter, Anreise, Etappen) auf `#/pack` und Verpflegung auf `#/trips/fuel`, ohne die Tour zu nennen.
- Plan, Packen und Unterwegs (`#/pack`, `#/ride`, `#/abfahrt`) zeigen die zuletzt auf diesem Gerät geöffnete Tour (`pack.currentTrip`). Der Tour-Pfad merkte die Tour nicht: wer den Pfad von La Gloria öffnete, nachdem er zuletzt eine Skitour offen hatte, landete bei der Skitour.
- Dieselbe Lücke hatten die Erinnerungen (Regen, Wetter, Licht, Wetter-Wecker: `url: '#/pack'`), der Chip einer Tour in einer Notiz und das Fenster auf Heute («Packliste»).
- Rennen haben ihre eigene Adresse (`#/race/<id>/planung`) und waren nicht betroffen; betroffen war die Tour-Seite eines Rennens, die als Tour dasselbe `#/pack` nutzt.

## Regel
- Ein Link, der zu EINER Tour gehört, nennt sie: `#/pack?trip=<id>`, `#/pack?day&trip=<id>`, `#/ride?trip=<id>` (`withTrip`, `src/lib/tripaddress.js`).
- Die App nimmt die Tour vor dem Bau der Seite aus der Adresse, macht sie zur geöffneten Tour und lässt die saubere Adresse stehen (`follow` in `src/App.svelte`, `tripParam`). Eine andere Tour baut die offene Seite neu.
- `tests/tripaddress.test.js` hält fest: jede Zeile des Tour-Pfads, die eine Seite der offenen Tour zeigt, nennt die Tour.

## Selbst entschieden
- Kein neues Datenfeld, keine Änderung an `api/`: die Server-Seite lässt `#/…?trip=…` schon durch.
- Heute, Seitenleiste, Schrittleiste und Tour-Seite behalten ihren Weg (`openTrip` beim Tippen); sie sind unverändert.
- Weitere Auffälligkeiten aus Nutzersicht (abgesagte Tour, Hauptknopf «Zur Startseite», «Was du hier tun kannst 43», abgeschnittener Chip) gehen als a/b-Fragen an Noah, nicht in diesen PR.
