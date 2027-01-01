# Die Velo-Mappe stimmt wieder

PR folgt · 01.01.2027 · Auftrag: Noah «impeccable test» (01.01.2027), Reparaturen ohne Frage laut Regel (Noah «4a» 21.12.2026) (Thread «Velo-Seite Canyon mit impeccable testen»)

## Was ist neu
- **Reparaturset:** «Neck tube/Halstuch» gilt nicht mehr als Ersatzschlauch, «Pump sack/Pumpsack Isomatte» nicht mehr als Minipumpe (`sheets2.js`, Zeilen `tube` und `pump`).
- **Einfahr-Plan:** Ein Werkstattbesuch allein macht die Zeile in der Blätterliste nicht mehr «erledigt», solange ein Schritt fällig ist (`moreState`); sie sagt dann «Schritt 2 fällig».
- **Werkstatt-Auftrag:** Hat ein neues Velo 300 km und ist «Erste Inspektion» im Einfahr-Plan nicht abgehakt, steht «Erstinspektion (300-km-Service)» im Auftrag (`withFirstService` in `sheets.js`). Wer sie im Auftrag abhakt, hakt sie im Einfahr-Plan mit ab.
- **Abhol-Check:** Eine Reparatur, die es nicht mehr gibt oder die erledigt ist, bleibt nicht in einem schon begonnenen Check stehen (`pickupCheck`).
- **Blätter wählen:** Die Auswahl öffnet sich am Handy direkt unter dem Knopf (neue Datei `SheetPick.svelte`, auch von `SheetFolder` genutzt), nicht 17'000 px tiefer.
- **Ausdruck:** Die Reiter der Velo-Seite, die Hilfezeile, der Velo-Reiter und der Merk-Stern kommen nicht mehr aufs PDF. Weil nichts Breites mehr mitdruckt, wird der Text nicht mehr klein gerechnet: Die Mappe hat dadurch 14 statt 10 Seiten, aber in lesbarer Schrift (Probe mit demselben Backup, gleiche Wörter).

## Was fällt weg oder rutscht tiefer
- nichts. Die Reparaturen ändern nur, was falsch angezeigt wurde.

## Selbst entschieden
- Der Weg «Besuch ≥ 14 Tage nach Kauf» in `firstServiceDone` bleibt, er blendet den Einfahr-Plan später von selbst aus; nur die Anzeige «erledigt» in der Liste ändert sich.
- Den Block «Vor dem Abgeben» im Werkstatt-Auftrag habe ich nicht angefasst (Noah ordnet ihn selbst).
- «Neu beginnen» im Abhol-Check bleibt wie es ist.
- Selbsterklärend: Die Seiten werden nicht voller, es kommt eine Zeile im Auftrag dazu und es fällt eine falsche Anzeige weg; nichts wird schlechter.
- Nicht gebaut, weil es Neues ist und auf Noahs Antwort wartet: kürzere Seite, Lücken im Zweispalter, wiederholte Zeilen, drei Drücke.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 01.01.2027: Erstinspektion gehört in den Werkstatt-Auftrag (`docs/decisions/velo-mappe-reparaturen.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. `#/bikes?bike=canyon-world-cup&sheet=all` öffnen: Reparaturset ohne Halstuch und Pumpsack, Einfahr-Plan «Schritt 2 fällig».
2. Werkstatt-Auftrag: «Erstinspektion (300-km-Service)» steht oben unter «Bitte machen».
3. Am Handy «Blätter wählen» tippen: Liste direkt unter dem Knopf.
4. «PDF teilen»: Seite 1 beginnt mit dem Blatt.
