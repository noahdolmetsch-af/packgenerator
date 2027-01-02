# Kursblick: der Reiter leuchtet nur, wo du bist

PR folgt · 01.01.2027 · Auftrag: Noah «a» (Thread «Kursblick mit impeccable testen», Fund F10)

## Was ist neu
- Märkte, Quellen und Titel-Seiten haben keinen leuchtenden Reiter mehr; «Tageskurse» führt zurück zum Start (`tab` in `src/pages/Kurse.svelte`).

## Was fällt weg oder rutscht tiefer
- Das Leuchten von «Tageskurse» auf diesen drei Ansichten fällt weg.

## Selbst entschieden
- Seite erklärt sich selbst: der Titel und der Pfad («Ich › Kursblick › Märkte») sagen, wo man ist; nichts Neues über dem Inhalt.

## Entscheide
- 01.01.2027: Noah «a» (`docs/decisions/kursblick-reiter-ehrlich.md`).

## Prüfschritte (nach dem Merge)
1. Kursblick › Märkte: kein Reiter leuchtet.
2. «Tageskurse» antippen: Start, Reiter leuchtet.
