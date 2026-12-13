# Bereichs-Symbol vor dem Titel

PR folgt · 13.12.2026 · Auftrag: Noah «1-5a» (13.12.2026), Idee 1 «Bereichs-Symbol vor dem Titel», Thread «App stylisher machen mit Symbolen»

## Was ist neu
- Der grosse Titel von **Touren, Meine Velos, Auswerten (Stand, Wochenblick, Verlauf, Übersicht, Fragen), Woche (Diese Woche, Woche planen) und Ich** hat eine kleine Kachel davor: das Symbol des Ortes (dasselbe wie in der Seitenleiste und der unteren Leiste) in der Farbe des Ortes, 36 px gross, Symbol 20 px. Man sieht sofort, in welchem Ort man ist.
- Neuer Baustein `src/lib/ui/AreaTile.svelte`; `PageHead` und `VeloHead` nehmen dafür die Angabe `place`. `PlaceIcon.svelte` kennt jetzt auch `me`.

## Was fällt weg oder rutscht tiefer
- Nichts. Der Titel rückt um die Kachel (46 px) nach rechts; kein Wort und kein Knopf ändert sich. Einzige sichtbare Verschiebung: Auf dem Handy rutscht der Link «Hauptausrüstung» auf Velos eine Zeile tiefer zu «Material» und «Abschnitte», weil der Titel mit Kachel die Zeile füllt; die Seite wird nicht höher. Der Browser-Tab und die Pfadzeile lesen weiter nur das Wort des Titels (die Kachel hat keinen Text).

## Selbst entschieden
- Selbsterklärend-Prüfung: Die Kachel ist reine Hilfe zum Erkennen des Ortes, sie ist stumm für Vorlese-Programme und hat keine Funktion. Nichts neu über dem Inhalt, nichts überladen (ein Symbol pro Seite). Nichts schlechter: Titel bleiben einzeilig bei 320 px («Meine Velos», «Wochenblick»).
- Nur Seiten, die ein Ort aufmacht, bekommen die Kachel; Unterseiten mit Pfadzeile («‹ Velo › Pflege») bleiben ohne, damit kein Titel doppelt Symbol und Pfad trägt.
- Heute hat keinen Titel mit Symbol (die Begrüssung bleibt, wie sie ist; Heute fasst ein eigener PR an, Idee 6).

## Entscheide (eigene Datei `docs/decisions/bereichs-symbol-titel.md`)
- 13.12.2026: Noah «1-5a», alle fünf Fragen mit «a».

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient Klarheit («wo bin ich»); ändert keinen Plan.

## Prüfschritte (nach dem Merge)
1. Öffne Touren, Velos, Auswerten, Woche und Ich: vor dem grossen Titel steht eine Kachel mit dem Symbol des Ortes.
2. Die Kachel hat die Farbe des Ortes (Touren rostrot, Velos blau, Auswerten violett, Woche ocker).
3. Öffne eine Unterseite (zum Beispiel Velos › Pflege): dort steht keine Kachel.
