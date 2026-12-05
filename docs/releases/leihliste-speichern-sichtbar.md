# Leihliste: «Speichern» bleibt im Bild

PR folgt · 05.12.2026 · Auftrag: Nachtlauf 05.12.2026, Fund 4 (Thread «Bereich Velos und Material verbessern»)

## Was ist neu
- Ein Fehler behoben: In der neuen Leihliste schob die Meldung «Bitte mindestens eine Sache wählen.» den Knopf «Speichern» am Computer (1440×900) aus dem Bild. Die Meldung und die Knöpfe «Abbrechen» und «Speichern» stehen jetzt zusammen am unteren Bildrand, solange das lange Formular scrollt (am Handy über der unteren Leiste).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Kleine «Was ist neu»-Datei `leihliste-speichern-sichtbar` (auf Wunsch des Bündlers), obwohl es nur eine Fehlerbehebung ist.
- Der Test `leihliste-fehler-sichtbar.spec.js` bleibt unverändert; er war am Computer rot und ist jetzt grün.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Unter Velos und Material › Leihliste «Neue Leihliste» öffnen, einen Namen eintippen und «Speichern» tippen, ohne eine Sache zu wählen.
2. Die rote Meldung und die Knöpfe «Abbrechen» und «Speichern» stehen zusammen am unteren Bildrand, auch am Handy.
