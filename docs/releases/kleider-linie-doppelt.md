# Kleider auf der Packliste: Linie statt Rahmen, weniger Scheindoppelte

PR folgt · 29.12.2026 · Auftrag: Noah «3a 4a und alle Funde lösen» (Thread «Kleider packen mit impeccable testen»)

## Was ist neu
- **Linie statt Rahmen** (F4, Noah «3a»): der Bereich der Tour steht als dünne Linie unter der Temperaturleiste (mindestens 12 px breit); oben in «Am Körper» steht «Linie: diese Tour» (`TempBar.svelte`, `WornCard.svelte`).
- **Zwiebel doppelt** (F5, Noah «4a»): nur echte Doppelte zählen, Brillen, Beinlinge/Armlinge und Teile für abseits des Velos nicht (`neverTwice`, `twiceOf`); die Fragen stehen in einer geschlossenen Zeile «n× vielleicht doppelt» (`Onion.svelte`).
- **Tauschen in der Tasche** (F6): ein Kleidungsstück in einer Tasche lässt sich aus seiner Zeile tauschen (`CalmPack.svelte`).
- **Zwiebel am Handy** (F7): Name links, Tausch-Symbol rechts in der Zeile.

## Was fällt weg oder rutscht tiefer
- Der Rahmen um die Temperaturleiste fällt weg; «Rahmen: diese Tour» unten in «Am Körper» ist oben als «Linie: diese Tour».
- Die Fragen «Zweimal dieselbe Aufgabe» sind hinter einer geschlossenen Zeile.

## Selbst entschieden
- F6 nur als kleinster Schritt (Tauschen in der Zeile), die vier Orte selbst bleiben.
- Die Seite erklärt sich selbst, nichts ist überladen: eine Zeile oben in «Am Körper» ersetzt die Zeile unten.

## Entscheide (eigene Datei `docs/decisions/kleider-linie-doppelt.md`)
- 29.12.2026: Noah «3a 4a».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung
