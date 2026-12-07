# Vorschläge in den Wochenplan übernehmen: Heute abhaken

Noah 06.12.2026 «1a 2b 3b 4a 5» (siehe `docs/decisions/einplanen-fenster.md`): der Knopf steht überall, wo die App etwas vorschlägt. Zweiter Ort: der Hinweis unter «Heute abhaken».

- Der Knopf «Diese Woche einplanen» steht nur bei der Lücke (`hint.kind === 'gap'`), weil nur sie ein Vorschlag ist (eine Aktivität, die du länger nicht abgehakt hast). Erholung und Serie bleiben reine Beobachtung.
- Er öffnet dasselbe Fenster (`PlanSheet.svelte`) mit demselben Vorschlag wie die Seite «Woche» (`haken:<Aktivität>`); es gibt keine zweite Regel für Tag oder «Woche voll».
- Die Zeile bleibt ein Link nach Auswerten › Woche; der Knopf ist ein eigenes Ziel daneben.
