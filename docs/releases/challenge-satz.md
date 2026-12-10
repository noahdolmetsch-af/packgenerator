# Eigene Challenge in einem Satz

Auftrag: Noah «Challenges 13 15 17 Meilensteine 18, 19, 20, 21, 22» (09.12.2026, Thread «Challenges sichtbarer und motivierender machen»; Paket 3: 17)

## Was ist neu
- Auf der Seite Challenges gibt es zwischen «Neue Challenge» und «Ideen» den Teil «Eine Challenge in einem Satz». Ein Satz wie «5 × Gym im Dezember» wird gelesen: Zahl, Sportart und Zeit. Die App zeigt in einer Zeile, was sie verstanden hat («5 × Gym bis 31. Dezember»); erst «Anlegen» startet die Challenge.
- Die Challenge ist die Zähl-Challenge der Sportart (dieselbe wie auf der Seite der Sportart): jeder Haken der Sportart zählt, am Ziel gibt es einen Stern. Die laufenden stehen unter der Satz-Zeile mit «n von m» und «Beenden» (mit Rückgängig).
- Kennt die App die Sportart nicht oder passen mehrere, fragt sie mit einer Auswahl deiner Sportarten.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Ohne KI und ohne Netz: feste Regeln für Deutsch und Englisch (Monat, diesen Monat, diese Woche, bis Ende Jahr, in n Wochen, bis Datum). Ohne Zeit läuft sie bis Ende Monat und die Zeile sagt es.
- Ein Monat, der schon vorbei ist, meint das nächste Jahr; ein künftiger Monat beginnt an seinem Ersten.
- Gezählt werden Haken einer Sportart (nicht Minuten oder Kilometer); Zähler wie «100 km» bleiben bei den Tageszielen.
- Kein neuer Eintrag in `features.js`: es ist ein Teil der Seite Challenges.
- Selbsterklärend, nicht überladen, nicht schlechter: ein Feld mit Beispiel, nichts startet ohne «Anlegen», nichts über dem Inhalt.

## Entscheide (eigene Datei `docs/decisions/challenge-satz.md`)
- 09.12.2026: Noah wählt 17 (Verweis).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Challenges öffnen, «5 × Gym im Dezember» (oder eine deiner Sportarten) schreiben: eine Zeile sagt, was verstanden wurde.
2. «Anlegen»: die Challenge steht darunter mit «0 von 5»; auf der Seite der Sportart steht dieselbe Challenge.
3. «Beenden» und Rückgängig.
