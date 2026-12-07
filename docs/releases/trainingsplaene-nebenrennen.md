# Mehrere Rennen in einem Trainingsplan

PR #<Nummer> · 07.12.2026 · Auftrag: Noah «3» (Thread «Training rückwärts vom Rennen planen»)

## Was ist neu
- **Trainingspläne:** Läuft ein Plan «Rückwärts ab Renntag» auf ein Rennen zu und liegen weitere Rennen davor, steht unter «Wann und wie viel» die Gruppe «Weitere Rennen vor deinem Renntag». Jedes dieser Rennen lässt sich als **B-Rennen** (Woche davor 80 %, Rennwoche 60 %, Woche danach 70 % der Minuten) oder **C-Rennen** (nur die Rennwoche 85 %) merken; «Nicht beachten» ist die Voreinstellung und ändert nichts.
- «Die Wochen» schreibt unter jede betroffene Woche einen Satz («Ruhiger vor «Frühjahrsrennen» (B)»). Die Einheit am Renntag fällt weg, weil das Rennen sie ersetzt.
- Rennen in den letzten zwei Wochen vor dem Renntag ändern den Plan nicht (die ruhigen Wochen vor dem Hauptrennen gehen vor); ein Satz sagt das.

## Was fällt weg oder rutscht tiefer
- nichts. Ohne markiertes Rennen sind alle Wochen und Einheiten wie bisher.

## Selbst entschieden
- Selbstprüfung (Block 1): Erklärt sich die Seite selbst? Ja, die Gruppe hat ihre Überschrift, den Namen und das Datum über jeder Wahl und einen Satz, was B und C tun. Überladen? Nein, die Gruppe steht nur, wenn ein weiteres Rennen vor dem Renntag liegt, sonst erscheint nichts Neues. Schlechter? Nein, die Voreinstellung ändert nichts.
- Die Prozente (80/60/70 und 85) und die Grenze von 14 Tagen habe ich festgelegt; sie stehen an einer Stelle (`EASE`, `CLOSE_DAYS` in `src/lib/training/nebenrennen.js`).
- Eine Woche, die ohnehin leichter ist (jede vierte), wird nicht noch einmal gekürzt, sie bekommt nur den Satz.
- Die Wahl steht in einer neuen Einstellung `training.tplPrio` (`{ tripId: 'B'|'C' }`), nicht im Rennen selbst, damit der Datensatz der Rennen unberührt bleibt. Einstellungen reisen im Backup mit; am Backup-Code ändert sich nichts.
- Fertig-Regel: keine neue Seite und keine neue Funktion, sondern eine Gruppe auf der bestehenden Seite «Trainingspläne»; kein neuer Eintrag in `features.js`, kein eigener Absprung, `app-stand.md` und `namen.md` sind ergänzt. «Gut zu wissen»: der Satz in der Gruppe selbst.

## Entscheide (eigene Datei `docs/decisions/trainingsplaene-nebenrennen.md`)
- 07.12.2026: Noah wählt «3: Mehrere Rennen mit A, B, C» als erste Lücke des Trainingsplaners.

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung an Plan oder Vorhaben.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rennen: zwei Touren als Rennen markiert, das spätere mehr als zwei Wochen nach dem früheren.
2. Training › Woche › Trainingspläne › «Mehrtagesrennen», «Rückwärts ab Renntag», das spätere Rennen wählen.
3. Unter «Weitere Rennen vor deinem Renntag» beim früheren «B-Rennen» tippen: in «Die Wochen» tragen drei Wochen einen Satz, die Stunden der Woche davor, der Rennwoche und danach sinken.
4. «Nicht beachten» tippen: alles ist wie vorher. Seite neu laden: die Wahl bleibt.
