# Zwei kleine Patzer aus dem Online-Test der ganzen App

PR (offen) · 21.12.2026 · Auftrag: Noah «mach einen kompletten online test und repariere genau solche dinge selbständig» (Thread «Ganze App online durchtesten und reparieren»)

## Was ist neu
- Material › Leihliste ohne Liste zeigt «Neue Leihliste» nur noch einmal (in der Mitte). Oben beim Titel fehlt der zweite, gleiche Knopf.
- Training › Meine Aktivitäten: Die Abkürzung «Bikepark-Tage» erscheint nur noch, wenn diese Sportart eingeschaltet ist. Vorher führte sie auf eine leere Seite («Diese Sportart gibt es nicht mehr»), sobald die Sportart ausgeblendet war.

## Was fällt weg oder rutscht tiefer
- nichts (der doppelte Knopf oben fällt weg, sobald die Leihliste leer ist; mit einer offenen Liste bleibt er oben)

## Selbst entschieden
- Der Test lief gegen die echte Seite mit Noahs Backup vom 21.12. 16:35 (Handy 390, Laptop 1440×800): alle 229 Adressen der App-Stand-Liste, 712 weitere Links, die dort gefunden wurden, und alle 67 Touren (Tour-Seite und Rückblick). Keine Konsolenfehler, kein seitliches Schieben, keine leere Seite. Gefunden: die zwei Patzer oben.
- Nicht doppelt gebaut: «Zurück zu Touren» zweimal unten und der GPX-Knopf ohne sichtbare Form auf der Tour-Seite (Thread «Ganze Tour-Reise live durchklicken»).
- Prüfung «Selbsterklärend»: (1) Die Seiten erklären sich weiter selbst, (2) es kommt nichts dazu, ein Knopf weniger, (3) nichts ist schlechter geworden.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 21.12.2026: Reparaturen von doppelten oder toten Bedienelementen baut der Thread ohne Frage (`docs/decisions/klicktest-reparieren-selbst.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Material › Leihliste, ohne Leihliste: «Neue Leihliste» ist einmal da.
2. Eine Leihliste anlegen: oben beim Titel steht der Knopf wieder.
3. Training › Meine Aktivitäten: Jede Abkürzung unter «Zuletzt genutzt» öffnet eine Seite.
