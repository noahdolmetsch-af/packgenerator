# Körper-Zeile mit «Nicht jetzt»

Auftrag: Noah 01.12.2026 «Hiermit beginnen» (Vereinfachung 1, «Nicht jetzt»); die Körper-Zeile (Roter Faden, Thema 1) bekam «Heute nicht» nur als Übergang; Ziel Klarheit

## Was ist neu
- **Die Zeile «Dein Körper heute»** hat denselben Knopf «Nicht jetzt» wie die Karten auf Heute (heute, bis Sonntag, nie mehr) statt eines eigenen «Heute nicht» (`src/lib/koerper/KoerperZeile.svelte`).
- Jeder Ort (Woche, Tour, Rennen, Tour-Wetter) ist eine eigene Karte in «Nicht jetzt» (`CARD_OF` in `src/lib/koerper/koerper.js`); weggelegt steht sie unter Ich › Eigene Werte › «Auf Heute weggelegt» mit «Zurückholen».

## Was fällt weg oder rutscht tiefer
- Das eigene «Heute nicht» der Körper-Zeile und sein Speicher auf dem Gerät (`koerperzeileHeuteNicht`) fallen weg; eine heute weggelegte Zeile kommt einmalig wieder.

## Wie das zu Klarheit und Auffindbarkeit beiträgt
- Klarheit: ein Wort für das Weglegen auf Heute und in der Zeile.
- Auffindbarkeit: alles Weggelegte steht an einem Ort.

## Selbst entschieden
- Eine Karte je Ort statt einer für alle, damit «auf Woche weg» die Tour-Zeile nicht mitnimmt (wie vorher).
- Der alte Wert wird nicht übernommen (nur ein Tag lang gültig).
- Fertig-Regel: keine neue Funktion; Seite, Absprung, «Gut zu wissen» und Leer-Zustand bleiben wie bei der Körper-Zeile.

## Entscheide
- `docs/decisions/koerper-nicht-jetzt.md`

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Woche öffnen: die Zeile «Dein Körper heute» hat «Nicht jetzt».
2. «Nicht jetzt» › «Heute nicht» tippen: sie geht, «Rückgängig» steht 8 Sekunden.
3. Ich › Eigene Werte › «Auf Heute weggelegt»: «Körper-Zeile auf Woche» steht dort mit «Zurückholen».
