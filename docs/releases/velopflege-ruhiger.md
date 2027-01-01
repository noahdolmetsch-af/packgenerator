# Velopflege: ruhiger und richtig zum Jahreswechsel

PR folgt · 01.01.2027 · Auftrag: Noah «1a 2a 3a 4a 5a» (Thread «Velopflege-Seite verbessern», Impeccable-Test der Seite `#/bikes?tab=care` mit seinem Backup vom 01.01.2027)

## Was ist neu
- **Doppelte Fahrten sichtbar (1a):** unter der grossen Ketten-Zahl steht «davon 48 km doppelt · Aufräumen?» und führt ins Fahrtenbuch. Die Zahl kommt aus einer Stelle (`src/lib/care/doppel.js`), die auch das Fahrtenbuch benutzt.
- **Jahreswechsel (2a):** bis Ende Januar zeigen «Kosten», «Velomech & Jahr» und die Jahresbilanz das Vorjahr, solange das neue Jahr weder Fahrt noch Arbeit noch Kosten hat (`src/lib/care/jahr.js`).
- **Zuordnung beim Start (3a):** was die App ohne Frage zuordnen kann (gleicher Velo-Name in Strava, Regel, Fahrt vor dem Startwert), ordnet sie beim Öffnen selbst zu, mit «Rückgängig». Mit einer Kopie von Noahs Backup geprüft: 1321 wartende Fahrten → 0 (6 zählen, 1315 standen schon im Startwert), «Rückgängig» stellt alles wieder her.
- **Teile (4a):** neue Teile mit gleichem Tag und gleichen km stehen als eine Zeile «n Teile, alle gleich» (ab 4), «Alle zeigen» klappt sie auf; fällige, bald fällige und Teile ohne Startpunkt bleiben einzeln.
- **Rätselzeilen (5a):** jede Zeile unter «Mehr» hat einen Satz; die Filter heissen «Anzeigen:»; die zwei KI-Zeilen am Seitenende sind eine; der Listen-Editor der Inspektionen steht hinter der geschlossenen Zeile «Checkliste bearbeiten».
- **Reparaturen:** Fehlerbericht steht nicht im Velo-Verlauf (R1), «Problem speichern» hat am Handy den Knopf im festen Fuss und heisst «Frist» statt «Deadline» (R2), Daten ohne ISO-Schreibweise, «Stand» mit Datum, «CHF 2'968.50», «Kette gewachst» (R3), Auswahlfelder der Inspektionen nicht mehr abgeschnitten (R4), «bei 1 km» bricht nicht mehr mitten in der Zahl (R5).

## Was fällt weg oder rutscht tiefer
- Zweite KI-Zeile «KI ohne Internet: einmal laden …» → steht in der Zeile «Öffnet claude.ai …».
- Listen-Editor der Inspektionen (offen) → hinter «Checkliste bearbeiten» (zu).
- Einzelne gleiche Teilzeilen → eine Sammelzeile (aufklappbar).

## Selbst entschieden
- Sammelzeile ab 4 gleichen Teilen (bei 3 bleibt die Liste, wie sie ist); nur eine Gruppe (die grösste) wird gesammelt.
- Beim Start läuft die Zuordnung 4 Sekunden nach dem Öffnen, nicht im Testmodus.
- Seite erklärt sich selbst: jede Zeile unter «Mehr» sagt in einem Satz, was darin ist; nichts Neues über dem Inhalt; die Seite wird kürzer (Laptop 4443 → 3654 px).

## Entscheide
- 01.01.2027: Noah «1a 2a 3a 4a 5a» (`docs/decisions/velopflege-ruhiger.md`).

## Stand im Plan
- F6 (archiviertes Velo) und F7 (Editor der Inspektionen): Lösungsvorschläge bei Noah, noch nicht gebaut (ausser dem zugeklappten Editor aus 5a).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Velopflege › ein Velo mit doppelten Fahrten: unter der Ketten-Zahl «davon … km doppelt · Aufräumen?».
2. Teileliste: «n Teile, alle gleich» mit «Alle zeigen».
3. App neu öffnen: keine Zahl «1321 Fahrten warten» mehr.
