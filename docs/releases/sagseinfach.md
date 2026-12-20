# Sag’s einfach: ein Satz wird zur Tour

PR #2533 · 20.12.2026 · Auftrag: Noah «1-5a» (Thread «User Experience mutiger und unkonventioneller machen»), Probe 2

## Was ist neu
- In der Suche zeigt ein Satz zu einer Tour («morgen 80 km gravel albis mit dem grauen», «samstag skitour Piz Beverin», «wandern am Sonntag rigi mit Übernachtung») oben die Karte «So verstanden»: Tag, Art, Ort, km, Velo, Nächte, Regen.
- «Tour erstellen» (auch Enter oder ein gesprochener Satz) öffnet «Neue Tour» damit ausgefüllt; «Alles prüfen» öffnet «Hilf mir planen» mit denselben Antworten.
- Neuer Schalter «Sag’s einfach» in Ich › Darstellung › Zum Ausprobieren (an).

## Was fällt weg oder rutscht tiefer
- Bei einem solchen Satz steht die Karte oben; die Antwort der App aus den eigenen Daten erscheint dann nicht (wie heute schon bei einem Tour-Satz). Mit dem Schalter aus ist alles wie bisher.

## Selbst entschieden
- Siehe `docs/decisions/sagseinfach.md`: Art plus ein Zeichen reicht, nichts wird ohne «Neue Tour» gespeichert, km im Namen, keine eigene Erinnerung (dafür gibt es «Der Abend davor»).
- Prüfung selbsterklärend: Die Karte nennt, was verstanden wurde, und sagt in einem Satz, was der Knopf tut. Überladen: eine Karte statt der bisherigen Zeile. Schlechter: nichts, ausschaltbar.
- Fertig-Regel: Seite (`f.sagseinfach` mit Handbuch, Howto, Heimat `#/me/suche`), Absprung (Schalter und Suche), Gut zu wissen (`wissen/app.js`), leerer Zustand (ohne passenden Satz erscheint keine Karte, die Suche bleibt wie sie ist), nächster Schritt («Neue Tour»), App-Stand-Zeile.

## Entscheide (eigene Datei `docs/decisions/sagseinfach.md`)
- Noah «1-5a» 19.12.2026, Fragen 2a und 3a.

## Stand im Plan
- «Mutiger bedienen»: Schritt 2 von 5. Danach Heutebild, Wochen-Geschichte, «Immer so?».

## Prüfschritte
1. Suche öffnen, «samstag skitour Piz Beverin» schreiben: oben «So verstanden» mit Sa., Skitour, Piz Beverin, Tagestour.
2. «Tour erstellen»: «Neue Tour» öffnet sich mit dem Samstag, Skitour und dem Namen.
3. Ich › Darstellung › Zum Ausprobieren: «Sag’s einfach» aus, derselbe Satz zeigt die Suche wie bisher.
