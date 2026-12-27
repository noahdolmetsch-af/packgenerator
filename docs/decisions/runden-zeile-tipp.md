# Der Tipp auf die Runden-Zeile hat immer ein Ziel

23.12.2026 · Quelle: Noah «Morgen Runde nicht öffenbar nachdem ich 1 frage daraus beantwortet habe» (Reparatur, ohne Rückfrage)

- Die Runden-Zeile (`docs/decisions/runden-zeile.md`) zählt alle noch offenen Fragen der Runde; das Fenster der Morgen-Runde (`AbCard`) zeigt nur die fälligen. Hat das Fenster nichts zu zeigen (`abDue` = 0), geht der Tipp auf die Seite der Runde (`#/check/morning`, abends `#/check/evening`).
- Die Zahl in der Zeile wird nicht gekürzt: die Seite der Runde nimmt auch Fragen vor ihrer Zeit an.
