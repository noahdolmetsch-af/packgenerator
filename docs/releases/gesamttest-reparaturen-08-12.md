# Gesamttest vor dem Einfrieren: Mehrtagesrennen passt auf 320 px, Zahlen-Wächter wartet auf Sportjahr

PR (offen) · 08.12.2026 · Auftrag: Noah «Lass uns gleich einen Gesamttest starten» (Thread «Gesamttest vor dem Einfrieren»)

## Was ist neu
- **Trainingspläne › Mehrtagesrennen** ist auf einem sehr schmalen Handy (320 px) nicht mehr breiter als der Bildschirm: Das Auswahlfeld «Rennen» mit einem langen Rennnamen drückte die ganze Seite um 8 px nach rechts (seitliches Wischen, Titel und Brotkrumen angeschnitten). Die Spalte der Seite und das Feld dürfen jetzt schmaler werden als ihr längster Inhalt (`TrainingPlans.svelte`: `minmax(0, 1fr)`, `max-width: 100%`). Bei 390 px und am Computer sieht die Seite aus wie vorher.
- **Zahlen-Wächter (Nachtlauf)** liest «Auswerten › Sportjahr» erst, wenn die Zahlen dort stehen (`tests/e2e/gesamttest/zahlen-waechter.spec.js`): Unter Last (Handy, drei Arbeiter) las er die Seite noch während «Lädt …» und meldete «NaN» statt einer echten Abweichung. Kein Wert gelockert, nichts übersprungen.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Zwei kleine Reparaturen aus dem Gesamttest vom 08.12. in einem PR (der Thread darf nur einen Branch nutzen); beide ohne neue Funktion, darum keine «Was ist neu»-Zeile.
- Prüfregel (selbsterklärend, nichts überladen, nichts schlechter): Die Seite erklärt sich wie vorher; es kommt nichts dazu; bei 320 px ist sie jetzt ohne seitliches Wischen, bei 390 px, 1440×800 und 1440×900 unverändert (Bilder im Thread).
- Beweis: `alle-seiten.spec.js` für `#/flow/plans/multi` war bei 320 px rot (328 px breit, «off screen» bei Titel und Knopf), jetzt grün; der Zahlen-Wächter fiel auf dem Handy zweimal in Folge mit `Sportjahr = NaN`, mit dem Warten grün.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auf dem Handy (oder Fenster 320 px breit) Woche › Training › Trainingspläne › Mehrtagesrennen öffnen: kein seitliches Wischen, der Titel steht ganz da.
2. Bei 390 px und am Computer sieht die Seite aus wie vorher.
