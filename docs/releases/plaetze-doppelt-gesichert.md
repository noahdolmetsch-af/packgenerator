# Freie Prüfplätze: Bündler, Koordinator und automatische Kontrolle

PR (Nummer steht im PR) · 30.11.2026 · Auftrag: Noah «1a 2a» 30.11.2026 16:37 (Thread «Regeln und Anweisungen auf neuen Stand bringen»)

## Was ist neu
- `docs/regeln.md` Block 4: Solange weniger als 6 PRs in der Prüfung sind, wartet kein freigegebenes Paket. Der Bündler füllt nach jedem eigenen Merge sofort nach, der Koordinator prüft bei jedem Merge und Zwischenstand zusätzlich und stupst den Bündler an, und eine automatische Kontrolle füllt tagsüber alle 30 Minuten freie Plätze.
- `CLAUDE.md` («Limits»): gleicher Punkt.
- Nichts Sichtbares geändert, nur Regeln.

## Was fällt weg oder rutscht tiefer
- nichts (die Regel ergänzt «Keine leeren Plätze» vom 26.11.2026 und «Freie Plätze sofort füllen» vom 25.11.2026).

## Selbst entschieden
- Die Uhrzeiten der automatischen Kontrolle: Der Bündler nannte «ca. 07–23 Uhr», der Koordinator korrigierte auf «07–22 Uhr Zürich (laut Bündler)». Ich habe 07–22 Uhr eingetragen, dazu «verfällt nach 30 Tagen und wird erneuert» (Angabe des Koordinators).
- Ob die Kontrolle schon läuft, ist Sache des Bündlers; die Regel hält nur fest, dass es sie gibt.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 30.11.2026: Freie Prüfplätze doppelt gesichert – siehe `docs/decisions/plaetze-doppelt-gesichert.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Nichts zu prüfen in der App. Auf GitHub `docs/regeln.md` öffnen: Block 4 nennt «Freie Plätze sofort füllen, doppelt gesichert».
