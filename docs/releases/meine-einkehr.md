# Meine Einkehr-Orte

PR · 11.12.2026 · Auftrag: Noah «2.2» (Ausbau der fünf stärksten Funktionen) und «1-7 alle umsetzen» (Abschlussprüfung A3); Thread «Mehr schwere MTB-Touren»

## Was ist neu
- Jeder Ort für einen Halt (Restaurant, Café, Hütte, Laden) hat auf der Tourseite «Gut» und «Nicht nochmal»; ist einer gesetzt, erscheint eine Zeile für deine Notiz («nur bar», «Rösti top»).
- Der Knopf «Meine Orte» in der Liste der Halte zeigt nur die Orte, die du bewertet hast.
- Im Rückblick einer Tour mit geplanten Halten steht der Block «Wo hast du eingekehrt?» mit demselben Daumen und derselben Zeile.
- Unter «Wo willst du einkehren?» stehen dein Daumen und deine Notiz unter dem Ort (nur lesend).

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Siehe `docs/decisions/meine-einkehr.md`. Neu gespeichert wird nur die Einstellung `meine-einkehr` (Daumen, Notiz je Ort); sie geht mit dem Backup mit.
- Selbsterklärend: zwei kleine Knöpfe und eine Zeile unter dem Ort; die Notiz erscheint erst, wenn du einen Daumen gesetzt hast; der Rückblick-Block steht nur, wenn die Tour geplante Halte hat.

## Entscheide (eigene Datei `docs/decisions/meine-einkehr.md`)
- 07.12.2026: Noah wählte «2.2». 10.12.2026: «1-7 alle umsetzen». 11.12.2026: «Ja, beide bauen» (neue gespeicherte Listen).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Träume › Tourenvorschläge, eine Tour mit Orten für einen Halt öffnen, bei einem Ort «Gut» tippen: der Knopf wird grün, eine Zeile für die Notiz erscheint.
2. Notiz schreiben, daneben tippen, die Seite neu laden: Daumen und Notiz sind noch da, der Knopf «Meine Orte» zeigt den Ort.
3. Eine Tour mit geplanten Halten planen und im Rückblick öffnen: der Block «Wo hast du eingekehrt?» zeigt die Halte mit Daumen und Zeile.
