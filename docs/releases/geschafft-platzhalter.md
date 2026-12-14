# Geschafft: die Satz-Karte schiebt die Knöpfe nicht mehr

PR #(folgt) · 13.12.2026 · Auftrag: Fund des Wackel-Threads (13.12.2026), Thread «App reagiert auf jeden Haken»

## Was ist neu
- Auf der Seite «Geschafft» kommt die Karte «Was dieser Haken sagt» einen Moment später als der Rest. Ihr Platzhalter war eine feste Höhe von 112 px und damit bis zu 109 px niedriger als die echte Karte; beim Ankommen sprangen die Dauer-Knöpfe und «Setzen» nach unten (gemessen 423 → 532 px), und man tippte daneben.
- Der Platzhalter ist jetzt so hoch, wie die Karte meist ist: je nach Breite (Handy, Tablet, Computer) ein Richtwert, und sobald eine echte Karte da war, ihre gemessene Höhe (nur im Speicher der offenen Seite, nichts wird gespeichert).

## Was fällt weg oder rutscht tiefer
- nichts. Ist die echte Karte kürzer als der Platzhalter, rückt der Rest beim Ankommen ein Stück hoch, statt tief zu fallen.

## Selbst entschieden
- Nichts wird auf dem Gerät abgelegt (`sync/geraet.js` bleibt unberührt); die gemessene Höhe lebt nur, solange die App offen ist.
- Prüfregel: Die Seite erklärt sich selbst, nichts ist überladen, nichts ist schlechter geworden.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auf Heute eine Sportart abhaken, auf «Geschafft» die Dauer-Knöpfe ansehen.
2. Beim Ankommen der Karte «Was dieser Haken sagt» springen die Knöpfe nicht mehr nach unten.

## Gemessen (Testdaten, Handy 390 und Computer 1440)
- Echte Karte: 138 bis 161 px auf dem Handy, 117 px am Computer; der Wackel-Thread fand bei anderen Daten 221 px.
- Vorher sprangen die Knöpfe beim Ankommen um bis zu 49 px (Handy) nach unten. Nachher beträgt der Sprung beim ersten Haken einer Sitzung höchstens etwa 30 px (Richtwert 170 px), bei jedem weiteren Haken stimmt die Höhe auf wenige Pixel.
