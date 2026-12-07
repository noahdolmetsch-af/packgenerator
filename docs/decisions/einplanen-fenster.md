# Vorschläge in den Wochenplan übernehmen: ein Fenster, überall gleich

Noah 06.12.2026, auf die Frage «wie können wir diese Dinge noch besser verbinden? intelligente Vorschläge nutzerbezogen direkt in den Wochenplan übernehmen, überall» und den Entwurf mit Bildern: **«1a 2b 3b (Fenster zum Bestätigen oder Ändern: Tag, Zeit usw.) 4a 5 (Vorschläge aus allen Aktivitäten, die er zum Abhaken erfasst hat)»**.

- **1a überall:** der Knopf steht überall, wo die App etwas vorschlägt: Woche › Noch einplanen (erster Teil), danach Heute abhaken (Hinweis «seit n Tagen nicht abgehakt»), Träume «Planen», Aufholplan und Hinweise.
- **2b nur der Tag:** die App schlägt den Tag vor (freier Tag der Woche, nicht in den Ferien), die Uhrzeit wählt Noah.
- **3b Fenster:** «Übernehmen» schreibt nicht sofort, sondern öffnet `src/lib/ui/PlanSheet.svelte` mit Tag, Uhrzeit und Minuten; «Einplanen» schreibt, danach «Rückgängig» wie bisher.
- **4a Woche voll:** ist die Woche mit dem Vorschlag über dem Wochenplan plus 30 Minuten (`OVER_MARGIN`, dieselbe Grenze wie der Hinweis «mehr Zeit als dein Wochenplan»), sagt das Fenster es und nennt die kleinste offene Einheit, die weichen könnte (`fitWeek` in `src/lib/training/einplanen.js`). Es wird nichts verdrängt.
- **5 alle Aktivitäten:** jede Aktivität aus Aktiv, die Noah abhakt, ist eine Quelle («Deine Aktivitäten aus Aktiv»): mindestens 3 Haken in 60 Tagen, der letzte so lange her wie sein üblicher Abstand, diese Woche weder abgehakt noch eingeplant (`dueActs`). Eingeplant wird eine Einheit des Trainingsplans mit dieser Sportart (`sport`), die Aktiv beim Abhaken von selbst als erledigt zählt.
- Die geplanten Minuten der Woche kommen aus der gemeinsamen Stelle (`geplantWeek`, `src/lib/training/wochenzahlen.js`), nie aus einer eigenen Rechnung.
