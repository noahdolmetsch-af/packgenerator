# Demnächst und Serviceheft

PR #2867 (ersetzt 2847 und 2851) · 01.01.2027 · Auftrag: Noah «1 a b c 2a 3a 4c 5a» (Thread «Velo-Einkaufsseite mit impeccable testen»), Ideen b und c. Baut auf 2844 und 2845 auf (beide gemergt).

Ein Sammel-PR (Noah «a» 01.01.2027), darum eine Release-Datei und eine News-Datei.

# Teil 1: Demnächst


## Was ist neu
- Auf der Seite Werkstatt steht unter dem Auftrag eine geschlossene Zeile «Demnächst» mit der Zahl der Arbeiten und «etwa CHF …». Offen: je Velo (bei gewähltem Velo nur dieses) die Arbeiten, die bald fällig werden, mit Datum oder Kilometern und den Tagen, die noch bleiben, und mit dem Preis, den die Werkstatt dir letztes Mal dafür berechnet hat («etwa CHF 180, zuletzt Jan. 2026»); ohne Quittung steht «noch kein Preis».
- «Bald» ist das Wort der Pflegeseiten (`partStatus`, Zustand `soon`): 80 % eines Kilometer-Intervalls, 30 Tage eines Zeit-Intervalls, Verschleiss nahe am Grenzwert. Was schon fällig ist, steht im Auftrag und kommt nicht doppelt; was du zu Hause selbst machst (`shopSkip`) und das Wachsen der Kette bleiben draussen, wie im Auftrag.
- Eine Zeile öffnet die Pflegeseite des Velos. Eine Rechenstelle: `src/lib/werkstatt/vorschau.js` (nutzt `priceFor`, `partStatus`, `kmPerDay`, `orderSum`).

## Was fällt weg oder rutscht tiefer
- nichts (neue, geschlossene Zeile; sie fehlt ganz, wenn nichts bald fällig ist).

## Selbst entschieden
- Selbsterklär-Prüfung: die Seite beginnt unverändert mit dem Auftrag; «Demnächst» ist eine geschlossene Zeile direkt darunter (Content first, wie «Meine Werkstätten»); nichts wird schlechter.
- Leerzustand: ohne etwas Nahes gibt es die Zeile nicht, weil der Auftrag darüber schon sagt, dass nichts anliegt; ein zweiter Leertext wäre Lärm.
- Fertig-Regel: Erweiterung von «Werkstattbesuche und Belege» (Zeile in `docs/app-stand.md` erweitert), darum kein neuer `features.js`-Eintrag.
- Die Preise sind «was die Werkstatt zuletzt berechnet hat», ausdrücklich keine Offerte (Satz unter der Liste).
- Name: Die Zeile heisst «Demnächst» (so heisst dieselbe Vorschau schon in der Pflege); neue Zeile in `docs/namen.md`.

## Entscheide (eigene Datei `docs/decisions/werkstatt-vorschau-serviceheft.md`)
- 01.01.2027: Noah «1 a b c» (Idee b).

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert (Leitsatz «wann deine Kette Öl will»).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Werkstatt öffnen: unter dem Auftrag «Demnächst» (nur wenn etwas nah ist).
2. Zeile öffnen: Datum, Tage, «etwa CHF …, zuletzt …» oder «noch kein Preis».
3. Eine Zeile antippen: die Pflegeseite des Velos öffnet sich.


# Teil 2: Serviceheft


## Was ist neu
- Das Blatt «Garantie und Belege» (Velo-Mappe) führt jetzt als Teil «Serviceheft» jeden Werkstattbesuch des Velos nach Jahr auf: Datum, Werkstatt, Kilometer, Arbeit, Betrag, das kleine Belegfoto, «Rückerstattung offen», ein Link «Foto», wenn es fehlt. Über jedem Jahr stehen die Zahl der Besuche und die Kosten des Jahres.
- «Text kopieren» und «PDF teilen» nehmen das Serviceheft mit (Teile «Serviceheft 2026», «Serviceheft 2025», …).
- Auf der Seite Werkstatt steht bei gewähltem Velo unter dem Auftrag der kleine Link «Serviceheft» (neben «Auftrag als Blatt» und «Abhol-Check»).
- Rechenstellen: die Jahressumme kommt aus `costByYear` (`workshop.js`), die offenen Rückerstattungen aus `openRefunds` (`werkstatt/kosten.js`); das Blatt rechnet nichts neu.

## Was fällt weg oder rutscht tiefer
- Der Teil «Belege» des Blatts heisst jetzt «Serviceheft» und ist nach Jahren geordnet (gleiche Besuche, mehr Angaben).

## Selbst entschieden
- Erweiterung statt zweites Blatt: das Blatt «Garantie und Belege» listete schon alle Belege; eine eigene Liste wäre doppelt gewesen (Noah mag kein Doppeltes, Entscheid 19.12.). Der Koordinator hat meine Empfehlung a) bestätigt.
- Der Blattname bleibt «Garantie und Belege» (Mappe, Suche, Tests); das Serviceheft ist sein Teil und über den Link auf der Werkstatt-Seite zu finden.
- Selbsterklär-Prüfung: die Werkstatt-Seite bekommt nur einen kleinen Link in der vorhandenen Linkzeile; das Blatt wird nicht länger gemacht als die Belegliste vorher plus Jahreszeilen; nichts wird schlechter.
- Fertig-Regel: Erweiterung von «Garantie und Belege» (`f.warranty`) und «Werkstattbesuche und Belege» (`docs/app-stand.md` ergänzt), darum kein neuer `features.js`-Eintrag.

## Entscheide (eigene Datei `docs/decisions/werkstatt-vorschau-serviceheft.md`)
- 01.01.2027: Noah «1 a b c» (Idee c); Koordinator: erweitern statt eigenes Blatt.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Werkstatt öffnen, ein Velo wählen, «Serviceheft» antippen.
2. Im Blatt den Teil «Serviceheft» ansehen: Besuche nach Jahr mit Kilometern, Foto und Betrag.
3. «Text kopieren»: der Text hat die Teile «Serviceheft <Jahr>».
