# Vorschläge in den Wochenplan übernehmen, dritter Teil: Träume «Planen» (Ort Touren)

Auftrag: Noah 06.12.2026 «1a 2b 3b 4a 5», Thread «Wochenplan-Vorschläge verlässlich machen». Entscheide: `docs/decisions/einplanen-traeume.md`. Teil 1 (Seite «Woche») ist online, Teil 2 (Heute abhaken) im PR. Folgt: Aufholplan (Training).

## Was ist neu
- **«Planen» bei einem Traum auf der Seite «Woche»** führt nicht mehr zu Touren › Träume. Es öffnet gleich dort das Fenster «Tour planen» (`src/lib/dreams/PlanSheet.svelte`, dasselbe wie in Touren › Träume) mit Name, dem vorgeschlagenen Samstag, den Tagen und deinen Velos. Du änderst, was du willst, «Neue Tour» legt die Tour an, sie steht sofort in der Woche; «Rückgängig» nimmt sie zurück (der Traum ist dann wieder offen).
- Die Seite bleibt die Woche: du springst nicht mehr in die Packliste.

## Was fällt weg oder rutscht tiefer
- «Planen» öffnet nicht mehr die Seite Touren › Träume und danach die Packliste der neuen Tour. Wer die Packliste sofort will, öffnet die Tour aus der Woche oder aus Packen.

## Selbst entschieden
- Eine Tour zählt nicht zu den Trainingsminuten des Wochenplans, darum gibt es hier keinen Hinweis «Woche voll» (der gehört zu Einheiten im Trainingsplan).
- Der Vorschlag bleibt der Samstag der Woche (`weekDreams`), nicht neu gerechnet.
- Selbsterklärend, ruhiger, nicht schlechter: gleiche Karte, gleicher Knopf, ein bekanntes Fenster statt eines Sprungs auf eine andere Seite.

## Stand im Plan
- Noahs Wunsch vom 06.12.: dritter Teil. Offen: Aufholplan.
