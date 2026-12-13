# Rennen-Rückblick: «Was war zu viel?»

Auftrag: Noah «a» (13.12.2026, Thread «Rennen», Frage «Was war zu viel?» so verknüpfen wie «Was hat gefehlt?»)

## Was ist neu
- Im Reiter «Nach dem Rennen» steht unter «Was hat gefehlt?» eine zweite Karte «Was war zu viel?» (dieselbe Datei `src/lib/race/Lacked.svelte`, mit `kind="excess"`). Jedes Zuviel wird mit dem Punkt der Rennplanung aufgeschrieben, zu dem es gehört (oder «Etwas anderes»), und ist änderbar, löschbar (mit Rückgängig) und sortierbar (`EditList`).
- Das nächste Rennen zeigt es wieder: in der Planung eine Zeile «Letztes Mal zu viel: …» am Punkt (höchstens zwei Dinge, dann «…»), im Fenster des Punkts «In früheren Rennen zu viel» mit dem Rennnamen, und auf der Packliste die Zeile «Letztes Mal zu viel: … Zu Hause lassen?» (`src/lib/pack/LackedLine.svelte` mit `kind="excess"`).
- Gespeichert wird im Eintrag des Rennens (`stored.excess`, [{ id, point, text }], genau wie `stored.lacked`); gelesen von `src/lib/race/lacked-lib.js` (`excessOf`, `excessPast`). Kein neues Format, keine neue Tabelle.

## Was fällt weg oder rutscht tiefer
- Nichts. Die freien Fragen pro Blatt im Rennen-Check bleiben.

## Selbst entschieden
- Die Karte wird wiederverwendet (ein Parameter statt einer zweiten Datei), damit «gefehlt» und «zu viel» sich nie auseinanderentwickeln.
- Der Link zum Rennen-Check steht nur bei «Was hat gefehlt?», nicht doppelt.
- Die Neuheit hat keine Bilder (`ohneBild`); die Bilder an Noah zeigen es.

## Entscheide (eigene Datei `docs/decisions/rennen-zuviel.md`)
- 13.12.2026: Noah «a» (bauen wie beschrieben, gleiche Karte, zweite Liste).

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ein früheres Rennen › «Nach dem Rennen»: Karte «Was war zu viel?»: «Lichter» wählen, «Zweitlampe» schreiben, «Hinzufügen».
2. Das nächste Rennen › «Planung»: Punkt «Lichter» sagt «Letztes Mal zu viel: Zweitlampe»; antippen: Fenster nennt das frühere Rennen.
3. Packliste des nächsten Rennens: Zeile «Letztes Mal zu viel … Zu Hause lassen?».
