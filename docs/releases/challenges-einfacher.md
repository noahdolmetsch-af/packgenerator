# Challenges einfacher

Auftrag: Noah «1a 2a 3a 4a kleinigkeiten lösen» (01.01.2027), Thread «Abgeschlossene und neue Challenges vereinfachen». Entscheid: `docs/decisions/challenges-einfacher.md`.

## Was ist neu
- Eine vorbeigegangene Challenge (bei dir «winter outdoor cycling») ist auf Heute und Aktiv eine Woche lang eine Zeile mit «Dein Draussen-Jahr», danach nur noch unter Challenges › Vorbei. Niemand muss sie schliessen.
- Die Meditations-Challenge steht nur noch einmal auf Heute: die Kachel «Meditation» in «Heute abhaken» sagt «Tag 2 von 30». Ihre Karte bleibt auf der Meditations-Seite und auf Challenges.
- Challenges: zuerst «Läuft jetzt», dann «Vorbei (n)» zugeklappt, dann eine Karte «Neue Challenge». Eine Idee antippen startet sie heute (mit Rückgängig); Satz, Wochen-Ideen, Draussen und «Zeit für einen Blick» stehen hinter «Mehr Wege».
- Kleinigkeiten: Tage vor dem Start sind ein blasser Strich, die Meldung nach «Challenge beenden» nennt den Ort.

## Was fällt weg oder rutscht tiefer
- Die grosse Karte der vorbeigegangenen Draussen-Challenge (mit dem grünen Feld «Die Challenge ist durch», den 40 Punkten und «Schliessen») und der Knopf «Schliessen».
- Die eigene Karte «30 Tage Meditation» auf Heute und Aktiv (sie bleibt, wo die Kachel «Meditation» nicht steht).
- Das Fenster beim Antippen einer Idee (nur noch «Neue Challenge» und der Stift öffnen es).
- Der Satz «Eine Challenge in einem Satz», die Wochen-Ideen, Draussen und die Karte «Zeit für einen Blick» rutschen hinter «Mehr Wege».

## Selbst entschieden
- Selbstprüfung (Regel 1): weniger Karten über dem Inhalt, nichts Neues, nichts wegfallen ausser dem, was Noah gewählt hat; ohne die Kachel «Meditation» bleibt die Karte, damit von Heute nichts fehlt.
- Hat jeder Tag gezählt, sagt die Zeile «Ziel erreicht» statt «vorbei».
- Die Frage «Zeit für einen Blick» (alle 10 Tage) steht zuerst hinter «Mehr Wege», und die Zeile ist offen, solange die Frage fällig ist; so geht sie nicht unter.
- Vor «·» stand kein Leerzeichen («Meditation· Tag 2»); jetzt steht eins.
- Die Zahl der laufenden Wochen- und Zähl-Challenges melden ihre Karten der Seite, damit «Läuft jetzt» nur steht, wenn etwas läuft.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- `docs/decisions/challenges-einfacher.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge)
1. Challenges: unter «Läuft jetzt» nur, was läuft; «Vorbei (n)» aufklappen zeigt die vorbeigegangenen.
2. Eine Idee antippen (zum Beispiel «Dehnen»): läuft ab heute; «Rückgängig» nimmt sie zurück.
3. Heute: Kachel «Meditation» sagt «Tag n von m», solange die Meditations-Challenge läuft; keine eigene Karte dazu.
