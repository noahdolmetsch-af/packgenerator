# Skitouren: zwei Reparaturen aus dem Klicktest

PR · 18.12.2026 · Auftrag: Noah «Alle vier Pakete nacheinander» (Thread «Skitour online als Nutzer durchklicken»), Funde A3 und B9 des Klicktests; zuerst, weil Reparaturen Vorrang haben

## Was ist neu
- **«Wie dein üblicher Aufstieg» und «Neu für dich» rechnen nur mit Skitouren, die vorbei sind** (`pastOf` in `src/lib/skivorschlaege/regeln.js`: abgeschlossen, als erledigt markiert oder der Tag ist vorbei, nicht übersprungen). Vorher zählte schon eine einzige geplante Tour (noch nicht gefahren) als «deine letzten Skitouren» und ein geplanter Gipfel als «bekannt». Gilt auf der Seite der Vorschläge und im Block «Welcher Berg?» von «Neue Tour».
- **Der Tag einer Tour ist auf «Tour planen» ein Feld** (Datum unter dem Titel, `DateInput`), mit der Meldung «Tag der Tour geändert.» und Rückgängig (`setTripDay` in `src/lib/ski/skidb.js`).
- **«Als Skitour planen» sagt, für welchen Tag** es die Tour angelegt hat (Meldung «Tour für Samstag, 19. Dezember angelegt. Den Tag änderst du auf der nächsten Seite.») und bietet Rückgängig (die Tour wird wieder gelöscht, `deleteTrip`).

## Was fällt weg oder rutscht tiefer
- Nichts. Das Datum unter dem Titel von «Tour planen» steht jetzt als Feld statt als Text (gleiche Stelle).

## Selbst entschieden
- Auch «Neu für dich» (Gipfelbuch) zählt nur noch gemachte Touren; ein nur geplanter Gipfel ist noch nicht «gekannt».
- Der Standardtag («nächstes Wochenende») bleibt; neu ist nur, dass es gesagt wird und änderbar ist.
- Selbst-erklärend geprüft: ein Feld statt Text, eine Meldung statt Stille, nichts Neues über dem Inhalt; nichts ist schlechter geworden.
- Keine Datenänderung (kein neues Feld); `trip.startDate` wird wie bisher geschrieben.

## Entscheide (eigene Datei `docs/decisions/skitour-klicktest-pakete.md`)
- 18.12.2026: Noahs Wahl «Alle vier Pakete nacheinander».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Skitour für morgen planen: Touren › Tourenvorschläge › Skitouren zeigt noch keine Gruppe «Wie dein üblicher Aufstieg».
2. Auf einer Routenseite «Als Skitour planen» tippen: die Meldung nennt den Tag; auf «Tour planen» das Datum antippen und ändern, dann «Rückgängig».
