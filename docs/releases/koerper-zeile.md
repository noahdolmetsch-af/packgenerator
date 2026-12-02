# Körper-Zeile

Auftrag: Noah 30.11.2026 «1a» (Roter Faden, Thema 1); Ziel Klarheit

## Was ist neu
- **Eine leise Zeile «Dein Körper heute»** mit «Stand 07:12», «Warum?» und «Heute nicht» auf Woche, im Tour-Pfad einer geplanten Tour, bei den kommenden Rennen und in der Wetter-Karte «Für deine Tour» (`src/lib/koerper/KoerperZeile.svelte`).
- Sie sagt dasselbe wie die Karte «Für heute» auf Heute (Antwort des Tages aus Form und Erholung, mit Regler und Lernen); «Warum?» öffnet dasselbe Fenster mit deinen Werten gegen dein Übliches.
- «Heute nicht» blendet die Zeile für den Tag aus, nur an diesem Ort.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Wie das zu Klarheit und Auffindbarkeit beiträgt
- Klarheit: dieselbe Zeile mit denselben drei Dingen überall, wo der Körper etwas entscheidet; keine eigenen Formulierungen je Seite.
- Auffindbarkeit: wer fragt «Ist die Woche, die Tour, das Rennen gut für mich heute?», findet die Antwort an der Stelle, wo er plant.

## Selbst entschieden
- «Heute nicht» gilt je Ort und Tag. Ohne Antwort des Tages gibt es keine Zeile.
- Content first: die Zeile steht im Inhalt (nicht über dem Seitenkopf).
- Fertig-Regel: Seite (keine neue), Absprung (Zeile ist die Antwort), Leer-Zustand (ohne Antwort keine Zeile), «Als Nächstes» (nicht nötig), app-stand (Zeile ergänzt); «Gut zu wissen» und `FEATURE_MOMENTS` entfallen, weil keine neue Funktion mit eigener Seite.

## Entscheide
- `docs/decisions/koerper-zeile.md`

## Stand im Plan
- Roter Faden Thema 1 von 4 (weiter: Meine Woche, Übernehmen, Rennen).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Woche öffnen: eine leise Zeile «Dein Körper heute» steht über den Tagen.
2. «Heute nicht» tippen: sie verschwindet auf Woche, steht aber im Tour-Pfad.
