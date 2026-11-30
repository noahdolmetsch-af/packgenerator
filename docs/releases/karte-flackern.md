# Tourenkarte: Die Karte flackert nicht mehr

Fehler-Fix · 30.11.2026 · Meldung: Noah 30.11.2026 «touren sind nicht anklickbar», dann «mouseover spinnt – kommt, geht weg, kommt, geht weg, ultraschnell», Thread «Mehr schwere MTB-Touren».

## Was ist neu
- **Die Karte mit den Zahlen bleibt ruhig.** Fährt man am Computer mit der Maus über einen Punkt der Tourenkarte, erscheint eine Karte mit Titel, km, Zeit, Höhenmetern, Kondition, Technik, Wetter und «Tour öffnen». Die App rechnete mit einer Kartenhöhe von 132 Pixeln, die echte Karte war mit Wetterzeile bis zu 230 Pixel hoch und lag deshalb auf ihrem eigenen Punkt. Dann bekam die Karte die Maus statt des Punktes, der Punkt verlor sie, die Karte ging zu, der Punkt bekam die Maus zurück, und so weiter, in jedem Bild (gemessen: 89 Wechsel in 90 Bildern). Ein Klick traf den Punkt nie. Jetzt misst die App die echte Höhe der Karte und setzt sie neben den Punkt, und die Karte schliesst erst 0,18 Sekunden nach dem Verlassen des Punktes, damit die Maus die Karte oder den nächsten Punkt erreichen kann (gemessen: 0 Wechsel in 90 Bildern).

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Beide Teile der Reparatur zusammen: die echte Höhe (Ursache) und die kurze Schliessverzögerung (Sicherung, falls eine Karte doch einmal über einem Punkt landet).
- Am Handy ändert sich nichts (dort gibt es kein Hovern; erster Tipp zeigt die Karte, zweiter öffnet die Tour).
- Der Test nutzt eine echte Mausbewegung. Der bisherige Test hielt die Maus mit `hover({ force: true })` über den Punkt und konnte das Überdecken nicht sehen.

## Entscheide (eigene Datei `docs/decisions/karte-flackern.md`)
- 30.11.2026: Fehler-Fix einzeln, mit Test.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
