# Stopps in der Nähe: die nächsten zuerst

Auftrag: Noah «1-5a» 29.12.2026 18:38 (Thread «Wenig geprüfte Bereiche mit impeccable testen»), nach dem Impeccable-Test der wenig geprüften Bereiche (Bericht `/mnt/project-files/notes/impeccable-wenig-geprueft-2026-12-29/bericht.md`).

## Was ist neu
- Die Liste in Touren › Stopps in der Nähe (`Stops.svelte`) zeigt höchstens **zwei Stopps je Art, zusammen zehn**, die nächsten zuerst; **«Alle n Stopps»** zeigt den Rest (`data-stops-all-rows`).
- Jede Zeile hat **einen** Knopf für die Karte (Google Maps); OsmAnd ist ein leiser Link daneben.
- «Dann zu, öffnet 11:00» steht nicht mehr in Rot, sondern fett und grau.

## Was fällt weg oder rutscht tiefer
- Die lange Liste mit allen Treffern rutscht hinter «Alle n Stopps».

## Selbst entschieden
- Statt «Brunnen zu einer Zeile zusammenfassen» zeige ich je Art nur die nächsten zwei: das beantwortet «wo ist der nächste Brunnen?» genauso und braucht keine Gruppenzeile.
- Rot ist weg, weil bei Ankunft geschlossen fast immer dasselbe heisst und Rot dann jede zweite Zeile warnt.
- Eine Zeile bleibt ein Tipp auf einen Knopf; ein ⋯-Menü ist hier nicht nötig, weil Treffer nicht Noahs eigene Dinge sind (Regel «Jedes Ding hat ein ⋯»).

## Entscheide (eigene Datei `docs/decisions/stopps-weniger-zeilen.md`)
- 29.12.2026: Suchergebnisse zeigen die nächsten wenigen je Art, der Rest steht hinter einem Knopf (Noah «1-5a», Fund 3).

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts betroffen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Stopps in der Nähe öffnen: höchstens zehn Zeilen, zwei je Art, darunter «Alle n Stopps».
2. «Alle n Stopps» antippen: die ganze Liste erscheint; «Dann zu …» steht grau.
