# Rennen-Rückblick: «Was hat gefehlt?»

Auftrag: Noah «7» (12.12.2026, Funktionsstopp aufgehoben, Thread «Rennen»)

## Was ist neu
- Im Reiter «Nach dem Rennen» steht die Karte «Was hat gefehlt?» (`src/lib/race/Lacked.svelte`). Jedes Fehlende wird mit dem Punkt der Rennplanung aufgeschrieben, zu dem es gehört (oder «Etwas anderes»), und ist wie jede Liste des Rennens änderbar, löschbar (mit Rückgängig) und sortierbar (`EditList`).
- Das nächste Rennen zeigt es wieder: in der Planung eine Zeile «Letztes Mal fehlte: …» am Punkt (höchstens zwei Dinge, dann «…»), im Fenster des Punkts «In früheren Rennen gefehlt» mit dem Rennnamen, und auf der Packliste des Rennens die Zeile «Letztes Mal gefehlt» (`src/lib/pack/LackedLine.svelte`). Es zählen alle früheren Rennen, das neueste zuerst; dieselbe Sache nur einmal.
- Gespeichert wird im Eintrag des Rennens (`stored.lacked`, [{ id, point, text }]); gelesen von `src/lib/race/lacked-lib.js`. Kein neues Format, keine neue Tabelle, im Backup wie der ganze Rennen-Eintrag (Noah wählte «Im Eintrag des Rennens» am 12.12.).

## Was fällt weg oder rutscht tiefer
- Nichts. Die freien Fragen pro Blatt im Rennen-Check («Fragen nach dem Rennen») bleiben; die Karte verweist mit einem Link darauf.

## Selbst entschieden
- Nur «Was hat gefehlt?», nicht «Was war zu viel?»: die Frage im Rennen-Check gibt es schon, und «zu viel» hat keinen so klaren Ort in Planung und Packliste. Kann später dazukommen.
- Ein Eintrag zeigt sich nur bei Rennen, die nach dem Eintrag-Rennen kommen oder andere sind; ein Rennen sieht seine eigenen Einträge nie als «letztes Mal».
- Die Packliste-Zeile steht nur bei Touren, die ein Rennen sind (Rennen-Eintrag oder Rennen-Marke), und nur, wenn es einen Eintrag gibt.
- Die Neuheit hat keine Bilder (`ohneBild`); die Bilder an Noah zeigen es.

## Entscheide (eigene Datei `docs/decisions/rennen-gefehlt.md`)
- 12.12.2026: Noah «7» (Rennen-Rückblick) und Karte «Im Eintrag des Rennens».

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert (die Lücke stand auf der Liste «nach 21.12.»).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ein früheres Rennen › «Nach dem Rennen»: Karte «Was hat gefehlt?»: «Lichter» wählen, «Ersatzlicht» schreiben, «Hinzufügen».
2. Das nächste Rennen › «Planung»: Punkt «Lichter» sagt «Letztes Mal fehlte: Ersatzlicht»; antippen: Fenster nennt das frühere Rennen.
3. Packliste des nächsten Rennens: Zeile «Letztes Mal gefehlt».
