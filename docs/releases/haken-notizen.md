# Eine Notiz zu jedem Haken

PR folgt · 23.12.2026 · Auftrag: Noah «1d 2d 3a» (Thread «Notizen bei abgehakten Aktivitäten»)

## Was ist neu
- Jeder Haken kann eine freie Notiz tragen, bei «Freunde» und bei allem anderen, was man abhakt (Strava und Uhr eingeschlossen).
- Schreiben: Knopf «Notiz» in der Meldung nach dem Haken (kleines Fenster, speichert beim Schliessen), Feld «Notiz (freiwillig)» auf der Seite «Geschafft» und im Fenster beim langen Druck.
- Lesen und ändern: Haken-Verlauf › Liste zeigt die Notiz unter der Zeile; das ⋯ der Zeile hat «Ändern». Die Karte «Letzte Aktivität» auf Heute, die Suche und die Seite eines Uhr-Trainings zeigen sie auch.
- Eine Notiz hat immer nur einen Ort: am Haken, bei einer Strava-Fahrt an der Fahrt (dieselbe wie auf ihrer Seite), bei einem reinen Uhr-Training in den Antworten der Uhr (`docs/decisions/haken-notizen.md`).

## Was fällt weg oder rutscht tiefer
- nichts. In der Meldung nach dem Haken steht «Notiz» als dritter Weg neben «Was du geschafft hast» und «Haken-Verlauf».

## Selbst entschieden
- Selbsterklärend, nichts überladen, nichts schlechter: das Feld ist freiwillig, steht an der Stelle, wo schon «Wie war es?» ist, und erscheint in den Listen nur, wenn eine Notiz da ist; auf Heute kommt kein neuer Block dazu (Content first).
- Fertig-Regel: keine neue Seite und keine neue Funktion in `features.js`, darum entfallen Absprung, «Gut zu wissen» und Leerzustand (das Feld ist leer, solange nichts drinsteht); Zeile in `docs/app-stand.md` bei «Geschafft», «Haken-Verlauf» und «Letzte Aktivität».
- Höchstens 500 Zeichen, «Rückgängig» nach jeder Änderung, die Notiz geht beim Zusammenführen doppelter Haken nicht verloren.
- Der Text läuft nie durch `t()`: es ist, was Noah selbst schreibt.

## Entscheide (eigene Datei `docs/decisions/haken-notizen.md`)
- 23.12.2026: Noah «1d 2d 3a»: alle drei Wege zum Schreiben, alle Orte zum Lesen, auch Strava und Uhr.

## Stand im Plan (roadmap.md / vorhaben.md)
- kein Eintrag nötig (kleiner Ausbau an Gewähltem, dient Klarheit und dem Leitsatz «lernt dich besser kennen»: die Notiz ist die Antwort, die nur du geben kannst).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auf Heute «Freunde» abhaken, in der Meldung «Notiz» tippen, eine Zeile schreiben, «Fertig».
2. Auswerten › Woche › Haken-Verlauf › «Liste»: die Notiz steht unter der Zeile; ⋯ › «Ändern» ändert sie.
3. Seite «Geschafft» (Meldung › «Was du geschafft hast»): Feld «Notiz (freiwillig)» unter «Wie war es?».
4. Lange auf eine Kachel drücken: Feld «Notiz (freiwillig)», danach «Abhaken».
5. Heute: «Letzte Aktivität» zeigt die Notiz, solange die Karte da ist.
