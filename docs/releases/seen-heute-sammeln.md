# Eine Zeile auf Heute für Pässe, Hütten, Türme, Brücken und Wasserfälle

PR (Nummer folgt) · 24.12.2026 · Auftrag: Noah «Ja» (24.12.2026 01:34, Antwort auf die Frage nach der Heute-Zeile), Zugabe zur Seen-Challenge «1a 2b 3a 4b 5a und c»

## Was ist neu
- Heute: unter den Zeilen für Gemeinden und Seen eine einzige ruhige Zeile «Alpenpässe 12 von 130 · SAC-Hütten 3 von 150 · …» für die fünf Sammlungen; ein Tipp öffnet die erste Sammlung, in der noch Orte fehlen; «Ausblenden» schaltet sie ab.
- Auf der Ziel-Karte jeder der fünf Sammlungen in Neuland steht der Schalter «Zeile auf Heute zeigen».

## Was fällt weg oder rutscht tiefer
- nichts. Die Zeile erscheint erst, wenn Neuland einmal geöffnet wurde (wie bei den Seen), und nur für Sammlungen mit Orten (Türme, Brücken, Wasserfälle erst, wenn Neuland sie von OpenStreetMap geladen hat).

## Selbst entschieden
- Eine Zeile für alle fünf statt fünf Zeilen («ruhig halten, nicht überladen»).
- Gleiche Bauweise wie die Seen-Zeile: liest nur eine kleine, von Neuland gemerkte Zahl (`sammel.stand` in `db.meta`, nie exportiert), rechnet keine Fahrten selbst durch.
- Keine neue Katalogfunktion: Erweiterung von «Ziel» (Fertig-Regel: Absprung ist die Zeile selbst).

## Entscheide (eigene Datei `docs/decisions/seen-heute-sammeln.md`)
- 24.12.2026: Noah «Ja», siehe Datei.

## Stand im Plan (roadmap.md / vorhaben.md)
- Seen-Challenge: alle vier Schritte online, dies ist die Zugabe zur offenen Frage.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Neuland › Alpenpässe einmal öffnen, dann Heute: unter den Zeilen für Gemeinden und Seen steht «Alpenpässe … von 130».
2. «Ausblenden» tippen: die Zeile verschwindet; der Schalter auf der Ziel-Karte holt sie zurück.
