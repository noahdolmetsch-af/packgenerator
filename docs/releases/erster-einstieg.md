# Ein klarerer erster Start

Auftrag: Noah «1a 2a 3a 4a 5a» (07.12.2026, Thread «Ersten Einstieg in die App verbessern»). Fünf Teile eines Pakets für den ersten Start.

## Was ist neu
- «Starte hier» steht beim ersten Start direkt unter dem Gruss. «Heute entdecken» und die Zielkarten warten, solange eine neue App noch auf Touren und Material wartet (wer nur abhaken will, behält sie).
- Das Willkommensfenster fragt «Wofür kommst du?»: Touren planen, Aktivitäten abhaken, Velos pflegen. Die Wahl bestimmt, welche Beispiele hereinkommen, und ob «Starte hier» mit «Erstes Velo erfassen» oder «Erste Aktivität abhaken» beginnt.
- «Später» im Willkommensfenster ruht 3 Tage (vorher kam das Fenster bei jedem Öffnen wieder). In «Starte hier» steht die leise Zeile «Erst ansehen? Mit Beispielen füllen ›».
- Die Meldung «Die Beispiele sind drin» ist kürzer und hat den Knopf «Beispiel-Tour ansehen ›» (oder «Beispiel-Fahrt ansehen ›»).
- «Weiter zu Schritt 2» öffnet das Material mit dem Fenster «Neues Teil»; nach dem Material bietet eine Karte «Weiter zu Schritt 3» die neue Tour an. Die Karte ist ein gemeinsamer Baustein (`FirstNext.svelte`).

## Was fällt weg oder rutscht tiefer
- Auf Heute rutschen «Heute entdecken» und die Zielkarte beim ersten Start unter «Starte hier»; sie bleiben für Abhak-Nutzer sofort sichtbar und kommen nach dem ersten Velo oder Material wie bisher.
- Der Text der Beispiel-Meldung ist kürzer.

## Selbst entschieden
- Selbsterklärend: ja, der erste Bildschirm zeigt den nächsten Schritt oben; nichts überladen (eine Zeile mehr unter dem Gruss, dafür zwei Blöcke weniger davor); nichts schlechter: wer Daten hat, sieht Heute unverändert.
- Die Wahl im Willkommensfenster filtert Heute sonst nicht; sie steuert Beispiele und ersten Schritt.
- Das Feld `interests` hängt am bestehenden Eintrag `firstStart`; kein Schema-Wechsel, alte Backups funktionieren.
- Keine neue Funktion im Katalog: keine Zeile in `features.js`, die Zeile in `docs/app-stand.md` steht bei «Heute».

## Entscheide (für decisions)
- 07.12.2026: siehe `docs/decisions/erster-einstieg.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Neuer Browser-Tab ohne Daten: das Willkommensfenster fragt «Wofür kommst du?».
2. «Später» tippen, neu laden: das Fenster kommt nicht wieder; «Starte hier» steht unter dem Gruss mit der Zeile «Erst ansehen?».
3. «Mit Beispielen füllen ›» tippen: die Meldung hat «Beispiel-Tour ansehen ›» und öffnet die Packliste.
4. Frisch starten, «Weiter zu Schritt 2» tippen: das Material öffnet mit dem Fenster «Neues Teil».
