# Tagesauswahl und ruhende Fragen: weniger, aber bessere Fragen

PR folgt · 02.01.2027 · Auftrag: Noah «1a 2a 3a 4a 5a» (Thread «Wi gaht's + Datenanalyse»), Pakete 1 und 3 von 5

## Was ist neu
- **Tagesauswahl:** bei «Mehr» und «Alle» fragt jede Runde die vier Kernfragen (Schlaf, Akku, Stimmung, Zufriedenheit) und dazu nur 3 wechselnde aus den eingeschalteten Fragen (Morgen 3, Mittag 2, Abend 3). Die Reihe geht Tag für Tag durch die Liste, jede Frage kommt gleichmässig wieder dran. Die Zeile oben auf Heute sagt dann «Runde Abend: 6 Fragen warten» statt 24; die anderen warten unter «Weitere Fragen» und lassen sich trotzdem beantworten.
- **Ruhende Fragen:** fünf gleiche Antworten hintereinander (Beispiel: «Traum» fünf Mal «nichts»), und die Frage fragt nur noch einmal pro Woche. Eine andere Antwort holt sie von selbst zurück. Unter «Einstellungen der Fragen» steht die Liste «Ruhende Fragen» mit «Wieder täglich».
- Schalter «Jeden Tag eine Auswahl» unter «Einstellungen der Fragen»; aus = alles, was an ist, fragt wie bisher jeden Tag.

## Was fällt weg oder rutscht tiefer
- Bei «Mehr» und «Alle» fragen 17 bis 20 eingeschaltete Fragen nicht mehr jeden Tag, sondern alle paar Tage (sie stehen unter «Weitere Fragen»).

## Selbst entschieden
- Bei «Wenig» bleibt alles wie bisher (22 Fragen sind eine ruhige Runde); die Auswahl gilt ohne eigene Wahl nur ab «Mehr».
- Das Ruhen wird aus den Antworten gerechnet (nichts gespeichert ausser «Wieder täglich»), darum kommt eine Frage bei einer anderen Antwort von selbst zurück. Kernfragen, Sätze, eigene und Regel-Fragen ruhen nie.
- Selbsterklärend, nicht überladen, nichts schlechter: die Seite «Einstellungen der Fragen» bekommt zwei kurze Abschnitte, die Runden bleiben gleich.

## Entscheide (eigene Datei)
- `docs/decisions/tagesauswahl.md` (Noah «1a» «3a», 02.01.2027)

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient Klarheit und dem Leitfaden; keine Änderung an `roadmap.md` oder `vorhaben.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Wi gaht's › «Einstellungen der Fragen»: «Jeden Tag eine Auswahl» ist an (bei «Mehr»). Heute am Abend: «Runde Abend» zählt etwa 6 Fragen; unter «Weitere Fragen» stehen die übrigen.
2. Eine Frage fünf Tage gleich beantworten: sie steht unter «Ruhende Fragen»; «Wieder täglich» holt sie zurück.
