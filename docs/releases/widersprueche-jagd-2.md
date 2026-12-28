# Der Knopf stellt die Frage, und die Woche sagt, was sie zählt

PR 2717 · 27.12.2026 und 28.12.2026 · Auftrag: Noah «1a 2b 3b», «1b 2b» und «Ja, überall mitzählen» auf die Fragen der Widersprüche-Jagd (Runden 2 und 3) (Thread «Widersprüche auf der ganzen Live-Seite finden und beheben»)

## Was ist neu
- Eine Tour mit vergangenem Datum, die noch fragt «Hat sie stattgefunden?», hat als Hauptknopf die Frage («Hat sie stattgefunden?»); der Knopf bringt Ja, Nicht gefahren und Anders … ins Bild. Vorher stand «Weiter zum Rückblick» neben «Diese Tour ist noch geplant».
- «Was war dabei» einer Tour, die noch nicht gefahren ist, heisst «Was wird dabei sein» und sagt, dass es eine Vorschau ist.

- Auf Woche und Woche planen steht der Hinweis, dass die Woche mehr Zeit enthält als der Wochenplan deines Trainings, wieder als Satz («… mehr als die … deines Wochenplans. Eine Einheit zu verschieben oder wegzulassen ist in Ordnung.») mit der längsten offenen Einheit. Vorher war es eine leere Zeile mit einem Symbol.
- Die kleine Zeile unter einem Eintrag der Woche (`subOf`) greift nicht mehr auf eine Variable zu, die dort nicht existiert (sie hätte bei einem unbekannten Zusatz einen Fehler geworfen).

- Woche und Woche planen sagen, womit sie vergleichen: «Mehr als deine letzten vier Wochen (6 h 37)» statt «übliche Woche», damit es nicht neben «Deine übliche Woche: 7 h 55» (Heute, Auswerten) steht.
- Das Wochen-Abschluss sagt «1 Velo-Arbeit noch nicht eingeplant», wenn der Kopf der Woche «1 Velo-Arbeit offen» zählt (ein Vorschlag), statt «keine offene Velo-Arbeit».

- **Von Hand eingetragene Fahrten zählen überall mit** (Noah «Ja, überall mitzählen» 28.12.2026): die Wochen-Kilometer (`weekCalc`, `src/lib/weekcalc.js`) nehmen jetzt auch die Fahrten des Kilometerbuchs, die du von Hand eingetragen hast (`handRides` in `src/lib/kmbook.js`), nie doppelt mit einer gleichen Fahrt der Liste. Heute und Auswerten zeigen dann dieselbe Zahl wie Woche («Letzte Woche»). Test `tests/weekcalc-hand.test.js`.

## Was fällt weg oder rutscht tiefer
- «Weiter zum Rückblick» auf der Tour-Seite und auf Planen und Packen einer Tour, die noch auf ihre Antwort wartet. Den Rückblick erreichst du nach «Ja» wie bisher.

## Selbst entschieden
- Fund A der Runde 3: der Satz des Hinweises «mehr als dein Wochenplan» und seine Schwelle bleiben unverändert; nur der Zweig steht wieder in `hintText` (`src/lib/woche/words.js`).
- Hand-Fahrten werden nur mit `source: 'hand'` ergänzt (FIT/CSV-Einträge spiegeln schon Dateifahrten, sonst doppelt).
- Der Knopf bringt die Frage ins Bild und setzt den Fokus auf «Ja»; er antwortet nie selbst.
- Selbsterklärend: ein Knopf, ein Wort, keine neue Karte; nichts wird überladen.
- Nicht hier: der Umbau «nur noch eine Tour-Ansicht» (Noah «2b», der Tour-Pfad fällt weg) kommt nach dem Merge der Änderung zur abgesagten Tour in eigenem PR, mit Bildern vorher.

## Entscheide (eigene Datei `docs/decisions/widersprueche-jagd-2.md`)
- 27.12.2026: Noah «1a» (Hauptknopf = Frage), «2b» (eine Ansicht, Tour-Pfad fällt weg), «3b» (Vorschau bei künftigen Touren); «1b», «2b» zu den Zahlen der Woche; 28.12.2026 «Ja, überall mitzählen» (Hand-Fahrten).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
0. (Woche) Woche öffnen, in einer Woche mit mehr eingeplanter Zeit als dein Wochenplan: unter den Zeilen «Letzte Woche» steht der Satz, keine leere Zeile mit Symbol.
1. Touren öffnen, eine Tour mit vergangenem Datum ohne Antwort wählen: die Karte sagt «Diese Tour wartet auf deine Antwort.», der Knopf «Hat sie stattgefunden?» bringt Ja, Nicht gefahren, Anders … ins Bild.
2. «Was war dabei» einer künftigen Tour öffnen: Titel «Was wird dabei sein» und die Zeile «Vorschau: …».
