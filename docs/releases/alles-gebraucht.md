# Hast du alles gebraucht? Eine Frage nach der Tour

Auftrag: Noah «1a 2a» 19.12.2026 (Thread «Unbenutztes Material nach Touren erkennen»)

## Was ist neu
- Rückblick, «Was hast du nicht gebraucht?»: zuoberst die Frage «Hast du alles gebraucht?» mit «Nein, ich tippe an» und «Ja, alles». «Ja, alles» nimmt gesetzte «nicht gebraucht» weg und bietet «Rückgängig».
- Statt der Knöpfe mit Namen steht jedes Teil als Kachel mit Foto (ohne Foto das Zeichen der Kategorie), nach Tasche geordnet; ein Tipp: nicht gebraucht, langer Druck: kaputt. «Alles gebraucht» und «Nichts gebraucht» pro Tasche bleiben.
- Die Zeile darunter sagt, ob die Tour zählt: «Noch nicht beantwortet …», «Alles gebraucht …» oder «n nicht gebraucht · … weniger nächstes Mal?».
- Nur beantwortete Touren zählen für «3× nicht gebraucht» (Packliste, Ballast, Packen lernt), «Nie gebraucht», «Bewährt», den Anteil «gebraucht» in Material, Faustregeln, Vorlagen-Hinweise und den Jahresrückblick. Eine Tour ohne Antwort ist «dabei, ohne Antwort» (gestrichelter Punkt).

## Was fällt weg oder rutscht tiefer
- Die Regel «Nichts angetippt: alles zählt als gebraucht» fällt weg (Noah «1a»). Ein alter Rückblick ohne Markierung zählt nicht mehr als «alles gebraucht», sondern als «ohne Antwort»; er lässt sich jederzeit nachträglich beantworten.
- Die Knöpfe mit Namen im Rückblick werden zu Kacheln (gleiche Bedienung).

## Selbst entschieden
- Ein Tipp auf eine Kachel oder einen Taschen-Link gilt als Antwort «Nein, ich tippe an»; so braucht niemand zuerst die Frage zu beantworten.
- Markierungen aus dem Abendblick und aus Sprachnotizen zählen als Antwort (sie sagen etwas über das Material).
- «Kurz: Alles gut» auf Heute bleibt ohne Antwort zum Material (sagt nicht, was in der Tasche blieb).
- «Dabei» zählt weiter jede Tour; nur «gebraucht» und «nicht gebraucht» zählen beantwortete. Darum sinken bei alten Rückblicken ohne Markierung die Zahlen «gebraucht» und «Kosten pro Gebrauch» steigt; das ist ehrlich, weil die App es nicht weiss.
- Prüfregel: Die Seite erklärt sich selbst (die Frage steht über den Kacheln, die Zeile darunter sagt den Stand); nichts ist überladen (eine Frage, zwei Knöpfe, die Kacheln ersetzen die Knöpfe); nichts ist schlechter (gleiche Tipps wie vorher, dazu Fotos).
- Fertig-Regel: keine neue Seite und keine neue Funktion in `features.js` (Teil des Rückblicks), darum keine neuen Hilfeorte.

## Entscheide
- `docs/decisions/alles-gebraucht-frage.md`

## Stand im Plan
- Unbenutztes Material nach Touren: Teil 1 von 2 (Frage und Kacheln). Teil 2 «Darf das daheim bleiben?», «Leichter geworden», Ansicht «Bleibt daheim» folgt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rückblick einer vergangenen Tour öffnen: «Hast du alles gebraucht?» steht über den Kacheln, darunter «Noch nicht beantwortet …».
2. «Ja, alles» tippen: Die Zeile sagt «Alles gebraucht …». Eine Kachel tippen: durchgestrichen, «Nein, ich tippe an» gewählt.
3. Nochmals «Ja, alles»: Markierung weg, «Rückgängig» holt sie zurück.
4. Material › Ansicht «Nie gebraucht»: zählt nur Touren mit Antwort.
