# Release-Fenster: 2–3 pro Tag, sichtbare Änderungen gesammelt

PR (Nummer steht im PR) · 30.11.2026 · Auftrag: Noah «a) 2-3 release fenster pro tag» 30.11.2026 17:50 und «20:30 Uhr» 17:51 (Thread «Regeln und Anweisungen auf neuen Stand bringen»)

## Was ist neu
- `docs/regeln.md` Block 5: Sichtbare Änderungen werden lokal gebaut und gesammelt (ohne PR und Push). Pro Release-Fenster (2–3 pro Tag, 08:00, 13:00 und 20:30 Zürich) bekommt Noah eine Freigabe-Seite mit allen fertigen Paketen. Erst danach öffnet der Thread die PRs, und der Bündler merged sie nacheinander. Ausnahmen: Reparaturen von rotem main und echte Datenfehler gehen sofort.
- `CLAUDE.md` («Pictures before the merge»): gleicher Punkt.
- `docs/regeln-archiv.md`: die bisherige Freigabe-Fassung steht wörtlich dort.
- Nichts Sichtbares geändert, nur Regeln.

## Was fällt weg oder rutscht tiefer
- Die Freigabe jedes sichtbaren PRs einzeln und sofort («Freigabe geht an den Bündler, wenn grün und Platz, geht es online») gilt nur noch gesammelt im Release-Fenster.

## Selbst entschieden
- Noahs Nachricht enthält nur «a) 2-3 release fenster pro tag». Die Einzelheiten (Freigabe-Seite mit allen Paketen, Ausnahmen für main und Datenfehler) stammen vom Koordinator; ich habe sie so eingetragen. Die Zeiten: Noah korrigierte «20:30 Uhr» für das dritte Fenster. 08:00 und 13:00 hat er nicht geändert; ich nehme sie als bestätigt.
- Wie die Fenster mit den Grenzen aus Block 4 zusammenspielen, habe ich so geschrieben: Die Grenzen (6 in der Prüfung, Reihenfolge der Wichtigkeit) gelten für die Pakete eines Fensters unverändert. Ein Fenster mit mehr als 6 Paketen wird also in der Reihenfolge der Wichtigkeit nacheinander abgearbeitet.
- «Freie Plätze sofort füllen» und die Kontrolle alle 30 Minuten (30.11.2026 16:37) habe ich nicht geändert: Sie füllen Plätze mit freigegebenen Paketen; freigegeben wird jetzt im Fenster.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 30.11.2026: Release-Fenster – siehe `docs/decisions/release-fenster.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Nichts zu prüfen in der App. Auf GitHub `docs/regeln.md` öffnen: Block 5 nennt «Release-Fenster: 2–3 pro Tag».
