# Serviceheft

PR #2867 (ersetzt 2851) · 01.01.2027 · Auftrag: Noah «1 a b c 2a 3a 4c 5a» (Thread «Velo-Einkaufsseite mit impeccable testen»), Idee c. Baut auf den PRs 2844, 2845 und 2847 auf.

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

## Entscheide (eigene Datei `docs/decisions/werkstatt-serviceheft.md`)
- 01.01.2027: Noah «1 a b c» (Idee c); Koordinator: erweitern statt eigenes Blatt.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Werkstatt öffnen, ein Velo wählen, «Serviceheft» antippen.
2. Im Blatt den Teil «Serviceheft» ansehen: Besuche nach Jahr mit Kilometern, Foto und Betrag.
3. «Text kopieren»: der Text hat die Teile «Serviceheft <Jahr>».
