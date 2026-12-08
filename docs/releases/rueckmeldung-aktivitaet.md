# Eine ruhige Rückmeldung für jeden Haken: Schritt 1

PR (Nummer steht im PR) · 07.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5a» (Thread «App reagiert auf jeden Haken»)

## Was ist neu
- Zählt Strava eine Fahrt oder die Uhr ein Training von selbst, steht in der Karte «Letzte Aktivität» auf Heute eine Zeile dazu, zum Beispiel «Velo draussen: der 3. Tag in Folge.». Es ist derselbe Satz, den es bisher nur nach einem Hand-Haken gab.
- Neue zentrale Stelle `src/lib/rueckmeldung/`: Sie wählt pro Ereignis genau eine Zeile nach fester Rangfolge (Stern, Wochenziel, Challenge, Serie, «Fast geschafft», erstes Mal, Pause, Häufigkeit, Vergleich). Auch die Meldung direkt nach einem Hand-Haken geht jetzt durch sie.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Selbsterklärend-Prüfung: Die Zeile steht in einer bestehenden Karte, es kommt höchstens eine Zeile dazu, nichts ist schlechter geworden.
- Eine Fahrt, die nur als Vorschlag wartet (Strava-Modus «erst fragen»), und ein Uhr-Training, das «Zählen?» noch fragt, bekommen keine Zeile: ohne Haken gibt es nichts zu sagen.
- Die Zeile steht nur in der Karte (heute und gestern), nicht in der stillen Zeile für ältere Tage.
- Fertig-Regel: Es ist keine neue Funktion, sondern eine Zeile in `f.lastactivity`; Seite, Absprung, Wissen und leerer Zustand gelten dort schon.
- Schritte 2 bis 4 (Fast geschafft mit Folgeangebot, motivierende Sätze, «Neu für dich» mit Merkdatei) folgen als eigene PRs; die Merkdatei (neue Datenspeicherung) wird mit der Kopie eines Backups getestet.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 07.12.2026: Eine ruhige Rückmeldung pro Ereignis, siehe `docs/decisions/app-reagiert-haken.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute öffnen: Ist die Karte «Letzte Aktivität» von heute oder gestern da und hat die Aktivität als Haken gezählt, steht eine Zeile unter den Zahlen.
2. Einen Sport von Hand abhaken: Die Meldung unten zeigt wie bisher einen Satz.
3. Eine Aktivität, die nur als Vorschlag wartet, hat keine Zeile.
