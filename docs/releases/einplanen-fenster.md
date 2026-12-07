# Vorschläge in den Wochenplan übernehmen, erster Teil: Seite «Woche»

Auftrag: Noah 06.12.2026 «1a 2b 3b 4a 5», Thread «Wochenplan-Vorschläge verlässlich machen». Entscheide: `docs/decisions/einplanen-fenster.md`. Folgen: Heute abhaken (Heute), Träume «Planen» (Touren), Aufholplan (Training), je ein eigener PR.

## Was ist neu
- **Ein Fenster zum Einplanen** (`src/lib/ui/PlanSheet.svelte`): «Übernehmen» bei einem Vorschlag in «Noch einplanen» öffnet es mit dem vorgeschlagenen Tag; du wählst Tag, Uhrzeit und Minuten; «Einplanen» schreibt, «Rückgängig» nimmt zurück. Gilt auch für «Verschieben» (Regentag).
- **Woche voll:** steht mit dem Vorschlag mehr in der Woche als im Wochenplan plus 30 Minuten, sagt das Fenster wie viel und nennt die kleinste offene Einheit, die weichen könnte. Nichts wird für dich entfernt.
- **Neue Quelle «Deine Aktivitäten aus Aktiv»:** jede Aktivität, die du abhakst und die nach deinem eigenen Rhythmus fällig ist, steht in «Noch einplanen» («Seit 25 Tagen nicht abgehakt, sonst alle 4 Tage»); eingeplant wird eine Einheit mit dieser Sportart im Trainingsplan. Die Quelle lässt sich unter «Woher kommen die Vorschläge?» ausschalten.
- Eine Einheit des Trainingsplans zeigt auf der Seite «Woche» jetzt ihre Uhrzeit, wenn sie eine hat.
- Reine Regeln mit Tests in `src/lib/training/einplanen.js` (`fitWeek`, `dueActs`, `sessionOf`); die Grenze «über dem Wochenplan» ist dieselbe wie beim bestehenden Hinweis.

## Was fällt weg oder rutscht tiefer
- «Übernehmen» in «Noch einplanen» schreibt nicht mehr sofort, sondern öffnet zuerst das Fenster (ein Tipp mehr; auf Wunsch von Noah, 3b). Ziehen auf einen Tag schreibt weiter sofort.

## Selbst entschieden
- Der Assistent «Woche planen» (Schritt für Schritt) bleibt wie er ist: dort wählt man die Tage ohnehin selbst.
- Die Vorschläge aus Aktiv kommen nur für diese und kommende Wochen, nie für vergangene.
- Selbsterklärend, ruhiger, nicht schlechter: gleiche Liste wie vorher, eine Quelle mehr (abschaltbar); das Fenster ist das von «Verschieben», dazu die Tageswahl und der Hinweis nur wenn die Woche voll ist.

## Stand im Plan
- Noahs Wunsch vom 06.12.: erster Teil. Offen: Heute abhaken, Träume, Aufholplan.
