# «Auf Kurs» nur, wenn die Hochrechnung reicht

Auftrag: Noah «Weiter» (06.12.2026, Gesamtklicktest Fund B4, Thread «Challenges sichtbarer und motivierender machen»)

## Was ist neu
- Bei der Challenge «Draussen» (und eigenen Challenges mit Tagesziel) steht «Auf Kurs» nur noch, wenn die Hochrechnung alle Tage erreicht. Sonst steht «Etwas dahinter», nie in Rot, mit dem Satz «Heute fehlen noch N Min. Jeder Tag, der zählt, hilft.» und der Hochrechnung darunter.
- Ziele im Blick zeigt für Draussen und eigene Challenges dasselbe Wort, weil beide aus derselben Rechnung (`challengeKurs`) lesen.

## Was fällt weg oder rutscht tiefer
- «Auf Kurs» bei vielen verpassten Tagen (es hiess bisher «Auf Kurs», solange das Tagesziel heute noch zu schaffen war). Wer ohne Hochrechnung startet (die ersten 2 Tage), sieht es wie vorher.

## Selbst entschieden
- «Alle Tage erreicht» heisst hier: die Hochrechnung ist mindestens die Gesamtzahl der Tage (nicht «fast»). Ein heute geschafftes Tagesziel bleibt «Geschafft».
- Selbsterklärend, nicht überladen, nicht schlechter: nur das Wort und ein Satz ändern sich, die Zeile bleibt ruhig bernstein statt grün.

## Entscheide (eigene Datei `docs/decisions/auf-kurs-hochrechnung.md`)
- 06.12.2026: «Auf Kurs» nur bei erreichter Hochrechnung.

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute, Karte «Draussen» mit einer laufenden Challenge, bei der mehrere Tage fehlen: die Zeile sagt «Etwas dahinter» (bernstein), nicht «Auf Kurs».
2. Ziele im Blick (Training › Ziele): Draussen zeigt dasselbe Wort.
