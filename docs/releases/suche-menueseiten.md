# Die Suche findet die Seiten des Menüs

Auftrag: Noah «jetzt» (Thread «Täglichen impeccable-Test um 4:40 einrichten»), Navigationstest vom 10.12.2026, Funde N-1 bis N-3.

## Was ist neu
- Die Suche findet jetzt als Seite: Handbuch, Kursblick, Hilfe und Funktionen, Neue Gemeinden, Meine Velos, Favoriten (die Seite aus dem Menü), Datenschutz und Nutzung und Heute. Wer den Namen tippt, sieht die Seite zuerst.
- «Heute» + Enter öffnet die Startseite Heute (vorher Auswerten › Stand, weil «Heute» sein alter Name ist).
- Enter öffnet eine Funktion, wenn sie der einzige Treffer ist (zum Beispiel «Rennatlas»).

## Was fällt weg oder rutscht tiefer
- nichts. Das Wort «Favoriten» zeigt jetzt zuerst die Favoriten-Seite und danach «Bewährtes».

## Selbst entschieden
- Die Zeile «Was die App kann» heisst in der Suche «Hilfe und Funktionen», wie die Seite selbst.
- Keine neue Funktion im Katalog (keine Zeile in `features.js`); die Seiten gab es schon, nur ihr Fund ist neu.
- «Hilfe» → Ich, «Packen» → Eigene Werte und die doppelte Markierung (N-4, N-5) bleiben, wie sie sind; es sind Klasse C ohne Auftrag.
- Selbsterklärend: nichts Sichtbares kommt auf eine Seite dazu, nur Treffer in der Suche.

## Entscheide (für decisions.md)
- 11.12.2026: Siehe `docs/decisions/suche-menueseiten.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Suche öffnen, «Handbuch» tippen: die Seite steht als erster Treffer, Enter öffnet sie. Ebenso «Kursblick», «Hilfe und Funktionen», «Neue Gemeinden», «Meine Velos», «Datenschutz».
2. «Heute» tippen, Enter: die Startseite öffnet sich.
3. «Rennatlas» tippen, Enter: der Rennatlas öffnet sich.
