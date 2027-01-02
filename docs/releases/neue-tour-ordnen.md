# Das Fenster «Neue Tour» ist kürzer und ordentlicher

Auftrag: Noah «1a 2a 3a 4a 5a» (02.01.2027, Thread «„Neue Tour planen“ mit impeccable testen»), alle fünf Vorschläge des Impeccable-Tests als ein PR.

## Was ist neu
- Nach «Sportart» stehen gleich Name, Velo, Tag und Dauer. Vorlage, Route und Absicht stehen hinter der zugeklappten Zeile «Schneller starten» (sie sagt, was darin gewählt ist). Der Name liegt am Handy auf dem ersten Bildschirm (vorher nach drei Bildschirmen); das Fenster ist am Handy rund 2000 statt 5700 px hoch.
- Die Fussleiste ist eine Zeile: «Verwerfen», die Zahl der Teile, «Tour erstellen» (vorher drei Zeilen, 145 px). Bei 330 px Breite steht die Zahl in einer Zeile darüber.
- Ein Tipp auf eine Absicht scrollt zu ihren Fragen (am Handy lagen sie hinter der Fussleiste). Der zweite Knopf im Absicht-Block heisst «Mit Absicht erstellen».
- Die Vorlage wird an einer Stelle gewählt (Reihe «Deine Vorlagen» mit Beispielen und «Wie letztes Mal»); die untere Faltung «Vorlage wählen» fällt weg. «Tour aus komoot» steht nur einmal.
- Die Vorschau der Packliste ist eine zugeklappte Zeile «Deine Packliste» mit Teilezahl und Gewicht; die Namen stehen erst aufgeklappt.

## Was fällt weg oder rutscht tiefer
- Die Faltung «Vorlage wählen» unten im Fenster fällt weg (die Vorlagen stehen in «Schneller starten»).
- Route, Absicht und Vorlagen rutschen hinter die Zeile «Schneller starten»; vorher standen sie direkt unter «Sportart».
- Der Link «komoot» im Block «Route» fällt weg (die Zeile «Tour aus komoot» bleibt).
- Die lange Packlisten-Vorschau ist zugeklappt.

## Selbst entschieden
- Selbsterklärend: die Zeile «Schneller starten» nennt, was darin gewählt ist («Route: …», Vorlage), und der Block bleibt geladen, damit «Vorschlag in einer Minute» weiter die erste Route findet.
- Die Wörter «Schneller starten» (ein anderes als «Schnellstart», das ist die Tagestour mit einem Tipp) und «Mit Absicht erstellen».
- Sportarten ohne Route (Wandern …) zeigen die Vorlagen-Reihe direkt unter «Sportart», ohne Zeile.
- Das automatische Speichern einer Tour beim ersten Tippen (AP29) bleibt unverändert.

## Entscheide (für decisions)
- 02.01.2027: Noah «1a 2a 3a 4a 5a», siehe `docs/decisions/neue-tour-ordnen.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › «Neue Tour»: nach der Sportart folgen Name, Velo, Wann, Wie lange.
2. «Schneller starten» öffnen; eine Absicht antippen: das Fenster springt zu den Fragen.
3. Die Fussleiste ist eine Zeile; «Deine Packliste» klappt die Teile auf.
