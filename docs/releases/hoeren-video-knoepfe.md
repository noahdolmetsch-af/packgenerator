# Videos: Die Knöpfe unter dem Video passen

21.12.2026 · Reparatur nach «Videos einfacher» (PR 2582), gefunden beim Live-Test am Handy (390 px) · Thread «Hören mit mehr kostenlosen Inhalten ausbauen»

## Was ist neu
- Unter einem laufenden Video (Reiter Videos) behalten «Ganzer Bildschirm», «YouTube» und «Schliessen» am Handy ihre ganze Breite und brechen bei Bedarf in eine zweite Zeile um. Vorher teilten sich die drei eine Zeile zu gleichen Teilen, und «Ganzer Bildschirm» war am linken Rand abgeschnitten.
- `tests/e2e/hoeren-youtube.spec.js` prüft, dass kein Knopf unter dem Video abgeschnitten ist oder über die Karte hinausragt.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Umbrechen statt kürzer schreiben: Die Wörter bleiben dieselben wie überall («Ganzer Bildschirm» auch bei den Karten), am Computer bleibt alles in einer Zeile. Seite erklärt sich selbst, nichts überladen, nichts schlechter.

## Entscheide
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Handy Ich › Hören › Videos öffnen und auf ein Bild tippen.
2. Unter dem Video sind alle drei Knöpfe ganz lesbar; «Ganzer Bildschirm» zeigt das Video gross.
