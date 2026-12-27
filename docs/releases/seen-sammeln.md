# Ziele für Pässe, Hütten, Türme, Brücken und Wasserfälle

PR (Nummer folgt) · 23.12.2026 · Auftrag: Noah «1a 2b 3a 4b 5a und c» (Thread «Seen-Challenge und Sammeln in der App»), Schritt 4 von 4

## Was ist neu
- Neuland: die Sammlungen Alpenpässe, SAC-Hütten, Aussichtstürme, Hängebrücken und Wasserfälle haben über der Liste dieselbe Ziel-Karte wie die Seen: «x von y» mit Balken, neu in diesem Jahr, «Von dir abgehakt» und «Auf einer Fahrt gefunden» getrennt, und wo am meisten fehlt (nach Kanton, wo der Ort seinen Kanton kennt: Pässe und Hütten).
- Tourenvorschläge: eine Tourenkarte nennt «Neue Sehenswürdigkeit am Weg», wenn die Strecke (bis 500 m) an einer Hütte, einem Turm, einer Brücke oder einem Wasserfall vorbeiführt, wo du noch nicht warst. Die Tourseite listet sie mit km, der neue Filter «Mit neuer Sehenswürdigkeit» zeigt nur solche Touren. Pässe und Gipfel hatten ihre Zeile und ihren Filter schon («Mit neuem Pass oder Gipfel»), die Bergseen kamen mit Schritt 1.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Eine Karte für alle fünf Sammlungen (`SammelZiel.svelte`), gezählt von derselben Stelle wie die Seen (`seenGoal` in `seen.js`); keine eigene Karte je Sammlung.
- Keine Heute-Zeile für die fünf: Noah wollte «x von y, neu in diesem Jahr, neu am Weg»; eine zweite ruhige Zeile auf Heute wäre mehr, als gewünscht war. Die Seen-Zeile bleibt.
- Hütten, Türme, Brücken und Wasserfälle haben auf der Tourkarte keine eigenen Zeichen (Raute und Dreieck gehören Pass und Gipfel), nur Karten- und Listenzeile.
- Keine neue Katalogfunktion: Erweiterung der Seen-Ziel-Seite und von «Neuland auf dieser Tour» (Fertig-Regel: Absprung hat der Chip in Neuland, Gut zu wissen und Handbuch stehen bei `f.seenziel`).
- Pässe: «Neu am Weg» gab es schon; die Karte in Neuland ist neu.

## Entscheide (eigene Datei `docs/decisions/seen-sammeln.md`)
- 23.12.2026: Wahl «5a und c», siehe Datei.

## Stand im Plan (roadmap.md / vorhaben.md)
- Seen-Challenge: Schritt 4 von 4 gebaut.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Neuland › Alpenpässe: die Karte «Ziel: alle Pässe» steht über der Liste.
2. Neuland › Wasserfälle (wenn geladen): «Ziel: alle Wasserfälle».
3. Tourenvorschläge: eine Karte mit «Neue Sehenswürdigkeit am Weg»; der Filter «Mit neuer Sehenswürdigkeit» zeigt nur solche.
