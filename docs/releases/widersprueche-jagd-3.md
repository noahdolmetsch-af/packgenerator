# Hinweis «mehr als dein Wochenplan» hat wieder Text

PR folgt · 27.12.2026 · Auftrag: Noah «4 weiter» (Widersprüche-Jagd: Zahlen, Heute und Woche; Thread «Widersprüche auf der ganzen Live-Seite finden und beheben»)

## Was ist neu
- Auf Woche und Woche planen steht der Hinweis, dass die Woche mehr Zeit enthält als der Wochenplan deines Trainings, wieder als Satz («… mehr als die … deines Wochenplans. Eine Einheit zu verschieben oder wegzulassen ist in Ordnung.») mit der längsten offenen Einheit. Vorher war es eine leere Zeile mit einem Symbol.
- Die kleine Zeile unter einem Eintrag der Woche (`subOf`) greift nicht mehr auf eine Variable zu, die dort nicht existiert (sie hätte bei einem unbekannten Zusatz einen Fehler geworfen).

- Woche und Woche planen sagen, womit sie vergleichen: «Mehr als deine letzten vier Wochen (6 h 37)» statt «übliche Woche», damit es nicht neben «Deine übliche Woche: 7 h 55» (Heute, Auswerten) steht.
- Das Wochen-Abschluss sagt «1 Velo-Arbeit noch nicht eingeplant», wenn der Kopf der Woche «1 Velo-Arbeit offen» zählt (ein Vorschlag), statt «keine offene Velo-Arbeit».

- **Von Hand eingetragene Fahrten zählen überall mit** (Noah «Ja, überall mitzählen» 28.12.2026): die Wochen-Kilometer (`weekCalc`, `src/lib/weekcalc.js`) nehmen jetzt auch die Fahrten des Kilometerbuchs, die du von Hand eingetragen hast (`handRides` in `src/lib/kmbook.js`), nie doppelt mit einer gleichen Fahrt der Liste. Heute und Auswerten zeigen dann dieselbe Zahl wie Woche («Letzte Woche»). Test `tests/weekcalc-hand.test.js`.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Der Satz selbst und seine Schwelle bleiben unverändert; nur der Zweig steht wieder in der Funktion der Hinweise (`hintText` in `src/lib/woche/words.js`).
- Selbsterklärend: keine neue Stelle; eine leere Zeile wird zum Satz.

## Entscheide (eigene Datei `docs/decisions/widersprueche-jagd-3.md`)
- 27.12.2026: Fund A der Runde 3 (leerer Hinweis); Noah «1b 2b 3a» zu den drei Widersprüchen der Zahlen (3a noch offen, siehe Entscheid).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Woche öffnen, in einer Woche mit mehr eingeplanter Zeit als dein Wochenplan: unter den Zeilen «Letzte Woche» steht der Satz, keine leere Zeile mit Symbol.
