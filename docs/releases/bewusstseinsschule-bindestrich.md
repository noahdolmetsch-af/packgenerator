# Reparatur: «Was ist neu» schreibt «Bewusstseins-Schule» mit Bindestrich

Auftrag: Koordinator 22.12.2026 (Wächter `guard.spec.js` Gruppe 8 bei 320 und 390 px in CI weiter rot), Thread «Bewusstseinsschule in Meditation einbauen»

## Was ist neu
- Die deutschen Texte der Neuigkeit schreiben «Bewusstseins-Schule» mit normalem Bindestrich. Das unsichtbare Trennzeichen aus der ersten Reparatur (PR 2616) genügte in CI nicht: der Wächter zählt «Schule» dann als zerbrochenes Wort. Mit Bindestrich sind es zwei kurze Wörter, die immer ganz auf eine Zeile passen.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur die Schreibweise in der Neuigkeit ändert sich; in der App selbst steht weiter «BewusstseinsSchule» (Name der Seite von Robin Kaiser). Der Wächter bleibt unverändert.

## Entscheide (eigene Datei)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Der Handy-Lauf in CI (`guard.spec.js` Gruppe 8, 320 und 390 px) ist grün.
