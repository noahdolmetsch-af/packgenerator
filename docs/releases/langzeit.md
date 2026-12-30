# Vor einem Jahr und Langzeit

Auftrag: Noah «3c» 29.12.2026 (Thread «Erholungsnote und Langzeit-Analysen bauen», Idee 1 der Analysen-Liste)

## Was ist neu
- Auswerten › Verlauf › «Dein Normal über die Jahre»: unter den Jahresbändern von HFV, Ruhepuls und Schlaf steht jetzt, wie dieselben 4 Wochen vor einem Jahr waren und wie die letzten 4 Wochen sind.
- Darunter zeigen zwölf Balken die Mitte jedes Kalendermonats über alle deine Jahre, mit einem Satz zum tiefsten und höchsten Monat (oder «kaum ein Unterschied»).
- Heute › «Für heute» › «Warum?»: unter jedem Wert der Uhr steht «Vor einem Jahr … · jetzt … (je 4 Wochen)».
- Rechnung: `yearAgo` und `seasonOf` in `src/lib/auswerten/normal.js`, `yearOf` in `src/lib/health.js`, Karte `src/lib/auswerten/Jahreslauf.svelte`.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Keine neue Karte auf Heute: die Zeile steht in «Warum?» (Content first). Auswerten bekommt keine neue Seite, nur Zeilen in einer Karte, die es schon gibt.
- Kein neuer Name in `docs/namen.md`: der Text auf der Seite nennt nichts Neues mit eigenem Namen.
- Von der Fertig-Regel nur das, was passt: keine neue Funktion in `features.js`; Absprung, «Gut zu wissen» und leerer Zustand sind die der Seite Verlauf (ohne zwei Jahre Daten fehlt der Jahreslauf, ohne Daten von vor einem Jahr die Zeile).
- Zahlen-Wächter: keine neue Zeile in `zahlen-waechter`; beide Orte lesen dieselbe Funktion, `tests/auswerten-langzeit.test.js` prüft sie und `tests/zahlen-stellen.test.js` hält die Stelle.

## Entscheide (eigene Datei `docs/decisions/langzeit.md`)
- 29.12.2026: Rechnung nur in `auswerten/normal.js`; Ort auf Heute «Warum?»; Jahreslauf nur ab zwei ganzen Jahren, ab 3 % Abstand.

## Stand im Plan (roadmap.md / vorhaben.md)
- Analysen-Liste Idee 1: gebaut; Idee 5 folgt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Verlauf öffnen: in «Dein Normal über die Jahre» steht unter jedem Wert «Dieselben 4 Wochen vor einem Jahr: … Die letzten 4 Wochen: …» und darunter die zwölf Balken mit dem Satz.
2. Heute: «Für heute» › «Warum?» öffnen (nur wenn die Karte da ist): unter Ruhepuls, HFV und Schlaf steht «Vor einem Jahr … · jetzt …».
