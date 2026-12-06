# Platz am Computer: Heute, Frage und «Für heute» nebeneinander

Auftrag: Noah «ja» 05.12.2026 und «fortfahren» 06.12.2026 (Dichte-Reihe, Seite Heute, zweiter Schritt).

## Was ist neu
- **Heute** (`src/lib/home/heute/Gruss.svelte`): ab 1100 px Fensterbreite mit Maus stehen «Frage am Morgen» und «Für heute» in zwei gleich breiten Spalten nebeneinander, «Heute abhaken» ist darunter die ganze Zeile. Fehlt eine der beiden Karten, nimmt die andere die ganze Breite. Handy und schmale Fenster unverändert.
- Gemessen bei 1440×800 mit erfundenen Daten: etwa 150 px weniger Höhe bis «Heute abhaken».

## Was fällt weg oder rutscht tiefer
- «Heute abhaken» rutscht nicht tiefer, sondern kommt in der Reihenfolge nach den beiden Karten (vorher stand es zwischen ihnen); wo es mit einer Antwort auf die Frage steht, rückt es höher.

## Selbst entschieden
- Nur die zwei Karten desselben Blocks; «Meine Tour» bleibt in der Wand (eigener Schritt).
- Keine Datenänderung, keine neuen Texte ausser der News.

## Entscheide (eigene Datei `docs/decisions/dichte-heute-spalten.md`)
- 06.12.2026: Dichte-Reihe, Heute zweiter Schritt (Noah «ja», «fortfahren»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Dichte (Mausmodus): Heute (zwei Schritte), Favoriten/Woche/Touren gemacht; Velos und Material, Auswerten, Ich folgen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Computer (Fenster ab 1100 px) Heute: Frage am Morgen und «Für heute» nebeneinander, «Heute abhaken» darunter.
2. Fenster schmaler als 1100 px: untereinander wie vorher.
3. Am Handy: alles wie vorher.
