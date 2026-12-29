# Der Haken-Verlauf ist leichter zu erreichen

PR (Nummer folgt) · 29.12.2026 · Auftrag: Noah «alle Funde» (Thread «Wochenblick-Verlauf mit impeccable testen»), mit den ★-Antworten 1a 2a 3a 4a

## Was ist neu
- **F1** Auf Auswerten › Wochenblick steht die Karte «Haken-Verlauf» bei «Mehr» und «Alles» als erste Karte von «Mehr dazu», gleich unter den fünf Zahlen. Vorher stand sie hinter rund zwanzig Karten (auf dem Handy bei 85 % einer 15 000 Pixel langen Seite).
- **F2** Der Sprung `?teil=verlauf` wartet, bis die Seitenhöhe 300 ms ruhig ist, springt bei weitem Weg sofort statt weich und prüft am Ende einmal nach. Vorher landete er bei langsamem Laden manchmal über 2 000 Pixel zu früh.
- **F3** Der Zeitraum-Schalter (10 Tage, 30 Tage, 3 Monate, Jahr) ist keine eigene Karte mehr, sondern steht in der Karte unter dem Titel; der Erklärsatz entfällt. Über dem Tagestotal steht derselbe Schalter klein mit dem Wort «Zeitraum» (gleicher gemerkter Wert).
- **F4** Im 30-Tage-Raster steht über der ersten Montagszahl und bei jedem neuen Monat das Monatskürzel; bei 3 Monaten und Jahr sagt eine graue Zeile, dass dunkler «mehr Tage in dieser Woche» heisst und die Zahl rechts Tage zählt.
- **F5** Ein Tipp auf eine Zeile des Rasters zeigt die Haken dieses Tages (bei Wochenfeldern: dieser Woche) direkt unter der Zeile, jede mit dem «…» der Liste; «Schliessen» oder erneut tippen schliesst. Mit der Tastatur: Enter öffnet den letzten Haken, Pfeile gehen zwischen den Tagen, Esc schliesst.
- **F7** Der Selbsttest ist eine Zeile: «Selbsttest vom 29. Dez.: alles stimmt. Nochmal prüfen» (ohne «22 Zahlen verglichen»).
- **F8** Die Zeitraum-Chips von Auswerten stehen am Handy zu dritt und zu zweit statt vier und eins allein.
- F6 (Name «Verlauf» dreimal) ist nicht geändert: `docs/namen.md` Zeile 58 legt «Haken-Verlauf» fest (Noah 27.11.2026).

## Was fällt weg oder rutscht tiefer
- Die Karte «Zeitraum für alles hier» mit ihrem Erklärsatz fällt weg (der Schalter steht in der Karte).
- «Haken-Verlauf» rutscht nach oben; «Dein Tag und deine Woche» und «Was auffällt» stehen dadurch unter ihm.
- Im Selbsttest fällt die Zahl der verglichenen Zahlen weg.

## Selbst entschieden
- Noah schrieb «alle Funde», die Fragen 1 bis 4 blieben unbeantwortet: ich habe jeweils die ★-Antwort (1a 2a 3a 4a) gebaut.
- Das Raster tippt man über die ganze Zeile (nächster Tag mit Haken im Umkreis von etwa 10 Pixeln), weil ein einzelnes 30-Tage-Feld am Handy nur etwa 6 Pixel breit ist.
- Tage, die nur durch eine Tour zählen, nennt das Feld mit «Eine Tour an diesem Tag zählt dafür».
- Selbsttest-Wort «Selbsttest» bleibt (namen.md Zeile 74).
- Selbsterklärend-Prüfung: die Seite wird kürzer vor der Karte, nichts kommt über den Inhalt, keine neue Karte; schlechter ist nichts.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 29.12.2026: Noah «alle Funde» → `docs/decisions/haken-verlauf-funde.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Wochenblick, «Mehr» wählen: «Haken-Verlauf» steht gleich unter den fünf Zahlen.
2. Link `#/auswerten/woche?teil=verlauf` öffnen: die Karte steht oben im Bild, der Zeitraum-Schalter ist in der Karte.
3. Im Raster auf eine Zeile bei einem grünen Feld tippen: die Haken darunter, «Schliessen».
