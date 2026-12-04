# Woche: Meditation hakt ab, Stunden einheitlich

PR #NNNN · 04.12.2026 · Auftrag: Noah «1a 2a 3a» (Antwort auf die drei offenen Fragen), Thread «Wochenplan-Vorschläge verlässlich machen»

## Was ist neu
- **Meditation hakt die Gewohnheit ab** (`src/lib/training/medtick.js`, aufgerufen in `saveSession` und `tick` in `src/lib/flowdb.js`): eine Meditation aus der App (Timer oder Haken) setzt den Haken bei «Meditation» desselben Tages in «Meine Woche». Eine vergangene Woche, ein Tag ohne Meditations-Einheit und eine losgelassene Einheit bleiben unberührt. Nimmt Noah den Haken weg, bleibt er weg (nur das erste Speichern tickt).
- **Stunden einheitlich als «1:20 Std»** auf Training › Woche (Karte «Diese Woche», Rückblick, Tooltips, Tabelle, Listenreihen, «Ziel …»), «Mein Trainingsplan» und den Rechenzeilen im Wochenplan («Plan: 16:30 Std von 15 Std»). Neu: `hmOf` in `lib/training/wochenplan-text.js`; `lengthOf` gibt immer H:MM, «45 Min» und «1.7 Std» entfallen.

## Was fällt weg oder rutscht tiefer
- «17.3 Std», «12 h 30 min», «0:06 h» und «je 90 Min» als Schreibweisen (alles «H:MM Std»).

## Selbst entschieden
- Der Schalter «Stunden pro Woche» im Wochenplan (Plus/Minus) und die Ziel-Stunden dort bleiben bei ganzen Stunden («15 Std»), weil es eine Einstellung ist, kein gemessener Wert.
- Der Einstieg «Nächste Woche» im Rückblick und die Plan-Seite «Wochenvorschlag» schreiben weiter halbe Stunden («8.5 h»); sie sind Schalter und liegen ausserhalb von Training › Woche.
- Das Zurücknehmen einer Meditation (Löschen) nimmt den Haken nicht mit weg.
- Ohne neues `t()` ausser dem News-Text; Zahlen nutzen den bestehenden Text «{n} h|plan».
- Fertig-Regel: keine neue Funktion, nur Korrekturen an bestehenden Seiten.

## Entscheide (eigene Datei `docs/decisions/woche-meditation-stunden.md`)
- 04.12.2026: 1a, 2a, 3a (Länge der Seite bleibt).

## Stand im Plan (roadmap.md / vorhaben.md)
- Kein Plan geändert.
