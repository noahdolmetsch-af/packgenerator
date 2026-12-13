# Wochenblick: Detailgrad und Tagesblatt

PR folgt · 13.12.2026 · Auftrag: Noah «1a 2a» (13.12.2026) zu «Wie können wir das noch schöner und besser machen?», Paket 1 von 2, Thread «App aus einem Guss umsetzen»

## Was ist neu
- **Detailgrad-Schalter** («Ruhig · Mehr · Alles», `src/lib/flow/wochendetail.svelte.js`, gemerkt auf dem Gerät in `localStorage` `pg.weekDetail`): unter dem Titel von Auswerten › Wochenblick. **Ruhig** (Start) zeigt das Wesentliche: fünf Zahlen mit Satz und Üblich-Band, «Gut gelaufen», Beobachtungen, Form, Ring, Spuren, Höhepunkte und Blick nach vorn. **Mehr** bringt Rhythmus, Körperdaten, Wochenstreifen, Antworten, ältere Wochen, «Dein Tag und deine Woche», Hinweise, «Wie du dich gefühlt hast» und den Haken-Verlauf zurück und zeigt bei den fünf Zahlen kleine Balken je Tag und die Zeile «Vorwoche, gleiche Tage». **Alles** bringt dazu «Alles, was du angelegt hast», «Was in deinen Tagen zusammenpasst», die Tabelle «Tag für Tag» und die Karten Tagestotal, Wochenpensum und Bericht. In den anderen Zeiträumen (Monat, Jahr, Alles, eigener Zeitraum) bleibt alles unter «Mehr dazu» und der Bericht so sichtbar wie bisher, weil er dort der Hauptinhalt ist; nur der Wochenblick darüber folgt dem Schalter.
- **Weniger Doppeltes** (Noah «2a»): Der Bericht mit Tagestotal und Wochenpensum wiederholte in der Woche die fünf Zahlen und zeigte «üblich» mit anderen Werten; er erscheint jetzt erst bei «Alles». Der Haken-Verlauf der Woche startet auch am Computer zugeklappt (Noah «4a»). Die Sprungleiste zeigt nur noch Karten, die auf der gewählten Stufe da sind.
- **Lücken und Lesbarkeit** (Noah «5a»): Die kurzen Karten am Computer stehen in zwei Spalten, die sich gleichmässig füllen (CSS-Spalten statt Raster, kein Loch mehr unter einer kurzen Karte; Lesefolge: erst die linke Spalte hinunter, dann die rechte). Die Diagramme der Beobachtungen messen ihre Karte, die Schrift bleibt dadurch mindestens 12 px gross, auch in einer schmalen Karte (vorher unter 9 px). Der Wochenstreifen nutzt ruhige Töne der App-Farbe statt Blau und Violett.
- **Fehler behoben:** In der Berichtszeile stand «1 h 58 h in 5 Einheiten» (doppeltes «h»); jetzt «1 h 58 in 5 Einheiten an 2 Tagen».
- **Tagesblatt** (`src/lib/flow/TagesBlatt.svelte`, Rechnen `dayFacts` in `src/lib/weektracks.js`): ein Tipp auf einen Tagesnamen in «Die Woche in Spuren» oder in der Tabelle öffnet ein Fenster mit Einheiten und Fahrten, der Nacht davor und danach, Ruhepuls, Stimmung und dem Abgehakten; Pfeile gehen zum Vortag und Folgetag der Woche, Escape und ✕ schliessen.
- Alle Zahlen kommen aus den vorhandenen Rechenstellen (`weekCalc`, Fitbit-Tage, Wochenstreifen, Zielrechnung), keine eigene Rechnung aus Rohdaten.

## Was fällt weg oder rutscht tiefer
- Auf «Ruhig» (dem Start) rutschen Rhythmus, Körperdaten, Wochenstreifen, Antworten, ältere Wochen, «Dein Tag und deine Woche», Hinweise, «Wie du dich gefühlt hast» und der Haken-Verlauf unter «Mehr»; «Alles, was du angelegt hast», «Was zusammenpasst» und der Bericht unter «Alles». Nichts ist gelöscht, jede Stufe ist ein Tipp entfernt, und die Wahl bleibt auf dem Gerät. Wer schon «Mehr» oder «Alles» gewählt hat, sieht die Seite wie vorher.

## Selbst entschieden
- Selbsterklärend-Prüfung: der Schalter hat ein Vorlese-Label («Detailgrad»), jede Stufe sagt in der Karte, was sie zeigt («Vorwoche, gleiche Tage», Erklärzeile unter der Tabelle); nichts wird bewertet.
- Start ist «Ruhig» mit dem kürzeren Inhalt, weil Noah «1a» (13.12.2026, nach der Prüfung des Wochenblicks) wollte, dass «Ruhig» nur das Wesentliche zeigt. Die Wahl gilt für die ganze Seite und bleibt auf dem Gerät (kein Backup nötig, es ist eine Ansichtseinstellung wie der Zeitraum).
- Für «Ziele erreicht» gibt es keine Tagesbalken (Ziele zählen über die Woche); die Vorwoche steht trotzdem da.
- Zu «4a» (lange Listen zugeklappt mit Zahl): «Alles, was du angelegt hast» mit den Zeilen «0 Mal» und die leeren Fragen unter «Deine Antworten» sind nur nach Stufe versteckt (Alles bzw. Mehr), nicht zusätzlich zugeklappt, und es gibt keine Zahl an der zugeklappten Zeile des Haken-Verlaufs; das folgt, wenn es nötig ist.
- Die Browser-Tests öffnen alle Karten und prüfen die ganze Seite; für sie startet die Seite auf «Alles» (`__pgCardsOpen`), kein Test wurde gelockert. Das einheitliche «Üblich» (Noah «3a») ist ein eigenes Paket mit Bildern vorab.
- Mehr Spuren, Farben und Bewegung, Wochen-Wechsel und drei Ringe folgen in Paket 2.

## Entscheide (eigene Datei `docs/decisions/wochenblick-detail-tagesblatt.md`)
- 13.12.2026: Noah «1a 2a 3a 4a 5a», «gerne mit Skizzen», Skizzen freigegeben (Tipp auf die Karte 13.12. 06:47).

## Stand im Plan (roadmap.md / vorhaben.md)
- «App aus einem Guss»: Wochenblick nach Zweispalten (PR 2305), Satz und Band (PR 2308), Ring und Spuren (PR 2317) jetzt Detailgrad und Tagesblatt (Paket 1); Paket 2 folgt.

## Prüfschritte (nach dem Merge)
1. Auswerten › Wochenblick: unter dem Titel «Ruhig · Mehr · Alles»; «Ruhig» ist kurz; «Mehr» bringt Wochenstreifen, Rhythmus und Antworten zurück und zeigt Balken je Tag und «Vorwoche, gleiche Tage».
2. «Alles» zeigt die Tabelle «Tag für Tag», Tagestotal, Wochenpensum und Bericht; ein Tipp auf einen Tag öffnet das Tagesblatt.
3. Pfeile im Tagesblatt wechseln den Tag, Escape schliesst; nach dem Neuladen steht die gewählte Stufe noch.
