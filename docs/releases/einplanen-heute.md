# Vorschläge in den Wochenplan übernehmen, zweiter Teil: Heute abhaken

Auftrag: Noah 06.12.2026 «1a 2b 3b 4a 5», Thread «Wochenplan-Vorschläge verlässlich machen». Entscheide: `docs/decisions/einplanen-heute.md`. Der erste Teil (Seite «Woche», `PlanSheet.svelte`) ist online. Folgen: Träume «Planen» (Touren), Aufholplan (Training), je ein eigener PR.

## Was ist neu
- **Knopf «Diese Woche einplanen» unter «Heute abhaken»:** die ruhige Zeile unter dem Haken-Block sagt bei einer Lücke («Yoga: 12 Tage ohne Haken, sonst alle 3 Tage»), dass du etwas länger nicht abgehakt hast. Daneben steht jetzt der Knopf; er öffnet dasselbe Fenster wie die Seite «Woche»: die App schlägt den Tag vor, du wählst Tag, Uhrzeit und Minuten; ist die Woche voll, nennt es die kleinste offene Einheit, die weichen könnte. «Rückgängig» nimmt es zurück.
- Der Vorschlag ist derselbe wie auf der Seite «Woche» (`buildWeek` mit `dueActs`): gleicher Tag, gleiche Regel. Ist die Aktivität diese Woche schon abgehakt oder eingeplant, steht kein Knopf da.

## Was fällt weg oder rutscht tiefer
- Nichts. Die Zeile bleibt ein Link nach Auswerten › Woche; der Knopf kommt nur bei einer Lücke dazu (nicht bei «Erholung» oder «Serie»).

## Selbst entschieden
- Nur die Lücke bekommt den Knopf: eine Erholung ist kein Termin, eine Serie braucht keinen Vorschlag.
- Selbsterklärend, ruhiger, nicht schlechter: eine Zeile mit einem kleinen Knopf statt einer neuen Karte; nichts über dem Inhalt.

## Stand im Plan
- Noahs Wunsch vom 06.12.: zweiter Teil. Offen: Träume «Planen», Aufholplan.
