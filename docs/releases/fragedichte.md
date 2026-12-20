# Fragedichte: wie viele Fragen «Wi gaht's?» stellt

PR folgt · 20.12.2026 · Auftrag: Noah «1a 2c mit Möglichkeit, Frage direkt bei der Fragerunde auszublenden … 3a 4a» (Thread «Wi gaht's + Datenanalyse»), Punkt 2c

## Was ist neu
- **Regler «Wie viele Fragen?»** in Ich › Wi gaht's › Einstellungen der Fragen: Wenig (22), Mehr (etwa 40), Alle (alle nicht zusammengelegten). Die Zahl steht auf jedem Knopf.
- Einmalig: deine gespeicherte Liste steht auf «Mehr». Eigene Schalter bleiben, eine schon gewählte Stufe bleibt.
- **«Ausblenden» in der Runde:** das «…» neben der Frage in der Mittags- und Abend-Runde auf Heute blendet sie aus (mit «Rückgängig»); später schaltest du sie in der Gruppe wieder ein.

## Was fällt weg oder rutscht tiefer
- Nichts. Die Liste der Schalter bleibt wie sie war; der Regler steht über der Karte «Feste Runden» in den Einstellungen der Fragen (auf dem Handy hinter der Zeile «Einstellungen der Fragen»).

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter: der Regler steht in den Einstellungen, nicht über dem Inhalt der Seite; die Runde auf Heute bekommt nur ein «…» (der gemeinsame Menü-Baustein).
- «Mehr» hat 18 Fragen dazu (u. a. Kaffee, Räuber, Schultern, Dank, Verbunden, Tiere, Wetter, Pokal); «Alle» schaltet auch die Beispielfragen ein, nicht die zusammengelegten.
- `density` wird nur gespeichert, wenn gewählt, damit eine frische Liste auf einem anderen Gerät die Wahl nicht überschreibt (siehe Abgleich-Regel für «Wi gaht's»).

## Entscheide (eigene Datei)
- `docs/decisions/fragedichte.md` (Noah «2c», 20.12.2026)

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient Klarheit und dem Leitfaden; keine Änderung an `roadmap.md` oder `vorhaben.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Wi gaht's › Einstellungen der Fragen: «Wie viele Fragen?» zeigt Wenig/Mehr/Alle mit Zahlen; «Alle» antippen, die Zahl «Fragen an» oben steigt.
2. Heute in einer Runde: «…» neben der Frage → «Ausblenden», dann «Rückgängig».
