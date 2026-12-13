# Anstiege im Routenbuch

Auftrag: Noah 13.12.2026, Karte «Welcher Teil des ersten Buchs soll als Nächstes in die App?» → «Anstiege» (Thread «Routenbuch für das Hope1000 erstellen»).

## Was ist neu
- Neuer Reiter **«Anstiege»** auf der Buchseite des Routenbuchs (`src/lib/race/book/BookClimbs.svelte`, Rechnung `climbsOf` in `src/lib/routenbuch/book.js`): jeder Anstieg mit Kilometern, Länge, Höhenmetern, Höhen von→auf, Schnitt und steilstem Kilometer; sortierbar nach Strecke, Höhenmetern oder steilstem Kilometer.
- Je Anstieg das **letzte Essen vor dem Fuss** und das **erste Essen nach dem Gipfel** (aus den Essens-Stopps des Buchs).
- «Wo bin ich? ab hier» setzt das Kilometerfeld an den Fuss und wechselt zurück; der Kilometer bleibt beim Wechsel der Reiter erhalten (er liegt jetzt in `BookPage.svelte`).

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Keine neuen Daten: die Anstiege stehen schon in der geladenen Buchdatei; es ändert sich nichts am Speicher, an Sicherung oder Abgleich.
- Kein neuer Funktionseintrag (gleiche Funktion «Routenbuch»).
- Prüfregel (Block 1): erklärt sich die Seite selbst (Titel, Sortierung, eine Taste je Anstieg), nichts überladen (ein Reiter mehr, Karten statt Tabelle), nichts schlechter (die anderen Reiter unverändert).

## Entscheide (eigene Datei `docs/decisions/routenbuch-anstiege.md`)
- 13.12.2026: nach «Wo bin ich?» und «Lücken» kommen die Anstiege (Noah, Karte).

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rennen mit geladener Buchdatei › «Routenbuch» › Reiter «Anstiege»: die Liste der Anstiege steht da.
2. «Sortieren nach» auf «meisten Höhenmeter»: der grösste Anstieg kommt zuerst.
3. «Wo bin ich? ab hier» bei einem Anstieg: «Wo bin ich?» öffnet sich am Fuss des Anstiegs.
