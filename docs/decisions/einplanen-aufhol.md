# Vorschläge in den Wochenplan übernehmen: Aufholplan

Noah 06.12.2026 «1a 2b 3b 4a 5» (siehe `docs/decisions/einplanen-fenster.md`): der Knopf steht überall, wo die App etwas vorschlägt. Vierter Ort: der Aufholplan im Training (Noah 29.11.2026 «4b»).

- Der Aufholplan war schon ein Angebot mit einem Tipp und «Rückgängig». Was fehlte, war 3b: jede Zeile kann im Fenster (`PlanSheet.svelte`) geändert werden, bevor etwas geschrieben wird.
- Änderungen sind nur für die offene Karte. Verschobene Einheiten werden über ihre Einheit gemerkt, neue lockere über ihren Platz in der Liste (ihre Nummer ändert sich bei jeder Berechnung).
- 4a «Woche voll» entfällt: der Aufholplan füllt eine Lücke zum Stundenziel; über das Ziel hinaus plant er nie.
