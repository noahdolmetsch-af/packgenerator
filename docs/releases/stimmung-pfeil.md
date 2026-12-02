# Stimmungs-Knöpfe und Pfeil bei «Gut zu wissen»

Auftrag: Noah «1a 2a 3a 4a 5a» (Probe «besseres Interface», Funde 1 und 2, gebündelt «3a»); Ziel Klarheit

## Was ist neu
- **Die fünf Antworten einer schnellen Frage** («Schlecht» … «Gut», in «Frage des Moments» und in den Fragerunden) sind auf einem sehr kleinen Handy (320 px) nicht mehr abgeschnitten (`src/lib/abfragen/AnswerInput.svelte`).
- **«Gut zu wissen · n» auf Heute** zeigt einen Pfeil, der sich beim Öffnen dreht; sie nutzt dafür die fertige Zeile `summary.lrow` (`src/lib/home/heute/JetztKarte.svelte`).

## Was fällt weg oder rutscht tiefer
- Nichts.

## Wie das zu Klarheit und Auffindbarkeit beiträgt
- Klarheit: ein abgeschnittenes Wort ist keine Antwort; ein zugeklappter Bereich ohne Pfeil sieht nicht anklickbar aus.

## Selbst entschieden
- Mini-Fix ohne Steckbrief (nur Grösse und ein vorhandener Baustein). Nur unter 360 px stehen die fünf Antworten in zwei Reihen (drei und zwei, in der Reihenfolge der Skala), damit jede ganz lesbar und mindestens 44 px breit ist; die Schrift bleibt, ab 360 px bleibt alles wie es war.
- Fertig-Regel: keine neue Funktion, daher entfallen Seite, Absprung, «Gut zu wissen»-Text und Leer-Zustand.

## Entscheide
- `docs/decisions/stimmung-pfeil.md`

## Stand im Plan
- Probe «besseres Interface»: Funde 1 und 2 erledigt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute auf einem schmalen Handy öffnen: die fünf Antworten der Frage zeigen ihre ganzen Wörter.
2. Unter «Jetzt dran» «Gut zu wissen» tippen: der Pfeil dreht sich.
