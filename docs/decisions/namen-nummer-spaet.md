# Nummern in docs/namen.md erst spät vergeben

> Ersetzt am 01.01.2027 durch `docs/decisions/namen-je-pr-datei.md` (eine eigene Datei je PR; die Nummern vergibt das Aufräum-Skript).

06.12.2026 · Quelle: Vorschlag des Bündlers (Thread «Mein Überblick») nach zwei Kollisionen am 06.12.2026 (zwei PRs nahmen dieselbe nächste Nummer), vom Thread «Regeln und Anweisungen auf neuen Stand bringen» als Kleinigkeit entschieden (Block 2: Kleinigkeiten entscheidet der Thread selbst, «Ändern» von Noah stoppt es).

## Regel

Eine neue Zeile in `docs/namen.md` kommt ans Ende der Tabelle, solange der PR offen ist ohne Nummer. Nach dem «go» des Bündlers wird der Zweig auf `main` gebracht und die Zeile bekommt die nächste freie Nummer. So nehmen zwei PRs nie dieselbe.

## Selbst entschieden

- Ich habe den Vorschlag des Bündlers (Nummer erst nach «go») mit seiner Alternative (Zeile ohne Nummer ans Ende) verbunden, weil beides zusammen die Kollision ausschliesst.
- Die Regel steht in `CLAUDE.md` beim Punkt «Names», nicht in `docs/regeln.md`, weil sie eine technische Handhabung einer Datei ist (Block 9: keine Arbeitsregel mit Verlauf).
- Keine Test-Änderung: Ob eine Zeile ohne Nummer die Prüfung der Namensliste stört, prüft der erste PR, der es nutzt; bis dahin bleibt es bei der Lesart oben.
