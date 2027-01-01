# Demnächst: was kommt als Nächstes und was kostet es

PR #2867 (ersetzt 2847) · 01.01.2027 · Auftrag: Noah «1 a b c 2a 3a 4c 5a» (Thread «Velo-Einkaufsseite mit impeccable testen»), Idee b. Baut auf den PRs 2844 und 2845 auf.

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

## Entscheide (eigene Datei `docs/decisions/werkstatt-vorschau.md`)
- 01.01.2027: Noah «1 a b c» (Idee b).

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert (Leitsatz «wann deine Kette Öl will»).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Werkstatt öffnen: unter dem Auftrag «Demnächst» (nur wenn etwas nah ist).
2. Zeile öffnen: Datum, Tage, «etwa CHF …, zuletzt …» oder «noch kein Preis».
3. Eine Zeile antippen: die Pflegeseite des Velos öffnet sich.
