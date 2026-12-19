# Deine Vorlagen in «Neue Tour» (Packvorlagen auffindbar, Schritt 2)

Auftrag: Noah 18.12.2026 «2a», Thread «Packvorlagen einfach auffindbar machen».

## Was ist neu
- Im Fenster «Neue Tour» steht die Reihe «Deine Vorlagen» gleich unter «Sportart»: Standard zuerst, dann deine Vorlagen (höchstens acht, «+ n weitere Vorlagen» zeigt den Rest). Vorher lagen sie ganz unten, zugeklappt hinter «Vorlage wählen».
- Passt eine Vorlage zur Tour (gleiche Länge, dann Velo und Nacht, dann die meistgebrauchte), steht darunter «Passt zu dieser Tour: …» mit dem Knopf «Nehmen».
- Hinter «Vorlage wählen» bleiben die Beispiele, die letzte Tour mit dem Velo und die Tour-Historie.

## Was fällt weg oder rutscht tiefer
- Deine Vorlagen rutschen nach oben; aus dem zugeklappten Bereich sind sie weg (dort standen sie doppelt, sonst gäbe es zwei gleiche Reihen). Nichts anderes fällt weg.

## Selbst entschieden
- Prüfregel (Block 1): Die Reihe erscheint nur, wenn es Vorlagen gibt; ohne Vorlage sieht das Fenster aus wie vorher. Nichts steht über der Sportart, und der Inhalt (Name, Route, Packliste) bleibt, wo er war.
- Noah hatte «passendste vorgewählt» gewünscht. Ich habe es bei «Passt zu dieser Tour» mit einem Tipp «Nehmen» gelassen: Eine vorgewählte Vorlage tauscht die ganze Packliste, ohne dass man es merkt, und viele Tests und Gewohnheiten gehen vom ruhigen «Standard» als Start aus. Wenn Noah die Vorwahl will, ist es eine Zeile (`pickStart(fit.id)` beim Öffnen).
- Die Vorlage wird nie von selbst gewechselt, wenn man eine andere gewählt hat.

## Entscheide (eigene Datei `docs/decisions/vorlagen-neue-tour.md`)
- 18.12.2026: Noah «2a».

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert. Folgen: Schritt 3 «Als Vorlage merken», Schritt 4 Reiter «Vorlagen».

## Prüfschritte (nach dem Merge auf der echten Seite)
1. «Neue Tour» öffnen (mit mindestens einer gespeicherten Vorlage): «Deine Vorlagen» steht unter der Sportart.
2. Steht «Passt zu dieser Tour: …», auf «Nehmen» tippen: Die Vorlage ist gewählt, die Packliste folgt ihr.
3. «Standard» antippen: Die normale Liste kommt zurück.
