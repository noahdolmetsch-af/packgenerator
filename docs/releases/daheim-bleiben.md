# Darf das zu Hause bleiben? Der Rückblick fragt nach 3 Touren

Auftrag: Noah «3a 4a 5a» 19.12.2026 (Thread «Unbenutztes Material nach Touren erkennen»), Teil 2 von 2

## Was ist neu
- Rückblick, unter den Kacheln: Ein Teil, das dreimal in Folge dabei war und nie gebraucht wurde, bekommt die Frage «Darf das zu Hause bleiben?» mit Foto, Gewicht und den drei Touren. Antworten: «Bleibt zu Hause», «Unter 10 °C» (Kleidung) oder «Nur über Nacht» (andere Teile im Standard) und «Bleibt dabei» (fragt nach 3 weiteren Touren wieder).
- Jede Antwort gilt sofort; die Zeile sagt, was sich geändert hat, mit «Rückgängig». Sind alle beantwortet, heisst die Karte «Leichter geworden», die letzte Zeile zählt Teile und Gewicht, die zu Hause bleiben.
- Material: neue Ansicht «Bleibt zu Hause» nach «Nie gebraucht».

## Was fällt weg oder rutscht tiefer
- Die Vorschläge «… zu Hause lassen» und «… nur unter n °C» bei «Was hat gefehlt?» erscheinen für Teile, die die neue Frage schon stellt, nicht mehr (sonst zweimal gefragt). Für andere Teile bleiben sie.

## Selbst entschieden
- «Bleibt zu Hause» statt «Bleibt daheim» (das Wort der App, `docs/namen.md`).
- «Leichter geworden» zählt alle Teile mit der Marke, ohne «seit Oktober» (die Marke hat kein Datum).
- «Nur über Nacht» legt das Teil in die Bausteine Biwak und Hotel/Hütte (eine davon kommt mit jeder Nacht).
- «Bleibt dabei» merkt sich den Tag der Tour (`keepAlong`); die Packliste zeigt «3× nicht gebraucht» danach auch erst wieder nach 3 neuen Touren.
- Prüfregel: Die Seite erklärt sich selbst (Frage, Grund mit den drei Touren, drei Knöpfe, danach was sich änderte); nichts ist überladen (die Karte erscheint nur bei Teilen, die 3× ungebraucht waren); nichts ist schlechter (vorher gab es nur «zu Hause lassen» als Häkchen und nur für Standard).
- Fertig-Regel: keine neue Seite und keine neue Funktion in `features.js` (Teil des Rückblicks und eine Ansicht von Material), darum keine neuen Hilfeorte; der Absprung ist der Link am Ende der Karte.

## Entscheide
- `docs/decisions/daheim-bleiben.md`

## Stand im Plan
- Unbenutztes Material nach Touren: Teil 2 von 2, damit fertig.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rückblick einer vergangenen Tour öffnen, ein Teil antippen, das auch auf den 2 Touren davor nicht gebraucht wurde: «Darf das zu Hause bleiben?» erscheint unter den Kacheln.
2. «Bleibt zu Hause» tippen: Die Zeile sagt «… bleibt zu Hause», «Rückgängig» holt es zurück.
3. Link «Alle in Material › «Bleibt zu Hause»»: die Ansicht zeigt das Teil.
