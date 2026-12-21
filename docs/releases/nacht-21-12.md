# Nacht 20./21.12.: Gesamttest «Zahlen stimmen überall» nach «Material in Ordnung bringen» nachgeführt

PR 2591 · Auftrag: Wackel-Thread, Nachtlauf mit Vorrang wie eine Reparatur von main (Block 7). Lauf 50700457441 (Nacht, d524ea4) und Lauf 50799572630 (Mittag, e770809). Kein Test wird gelockert, kein festes Warten, keine Frist verlängert.

## Was ist neu
- **`gesamttest/consistency.spec.js:112` («notes, gear and past trips: the same counts everywhere», Handy und Computer, jedes Mal rot, «waiting for .gmenu button «Gewichte erfassen» .badge»):** PR 2580 («Material in Ordnung bringen») ersetzt im «…»-Menü von Material «Gewichte erfassen», «Dinge prüfen» und «Lange nicht dabei» durch einen Helfer «Material in Ordnung bringen». Seine Zahl am Knopf zählt fehlende Gewichte UND fehlende Kategorien. Der Test, der die «Wiegen»-Zahl auf Heute mit Material vergleicht, liest jetzt die Zeile des Helfers («{n} ohne Gewicht», `data-tidy-counts`) und vergleicht diese Zahl weiter mit Heute. Der Vergleich bleibt derselbe (gleiche Zahl an beiden Orten), nur der Ort ist neu.
- Die beiden anderen roten Stellen derselben Läufe sind schon auf main repariert und brauchen nichts: `heute-startseite.spec.js:42` (Handy; PR 2574, «Immer so?» nur wo Platz ist) und die Basis des Dichte-Wächters für `#/gear` (PR 2574).

## Zusätzlich: Testserver wartet 480 statt 300 Sekunden
- Noah «A» (21.12.2026 17:45): `webServer.timeout` in `playwright.config.js` von 300 auf 480 Sekunden. Grund: in zwei von drei Nächten liefen je zwei Teile nicht, weil Bauen und Server-Start über 300 Sekunden brauchten. Ein gesunder Lauf wird nicht langsamer; die Frist eines einzelnen Tests bleibt. Entscheid: `docs/decisions/nacht-21-12.md`. «B» (einmal bauen, an alle Teile weitergeben) folgt als eigener Workflow-PR.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur Test; die App ist gewollt so (Noah «1-5a» 20.12.2026, Material einfacher Schritt 4).
- Der Vergleich Heute gegen Material bleibt streng; kein Wert wird übergangen.
- Keine sichtbare Änderung, deshalb keine Bilder.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: die nächste volle Prüfung zeigt `consistency.spec.js` grün.
