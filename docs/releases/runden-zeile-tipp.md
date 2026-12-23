# Die Zeile einer offenen Runde führt immer irgendwohin

PR folgt · 23.12.2026 · Auftrag: Noah «Morgen Runde nicht öffenbar nachdem ich 1 frage daraus beantwortet habe» (Thread «Wi gaht's + Datenanalyse»)

## Was ist neu
- Reparatur: Die Zeile ganz oben auf Heute («Runde Morgen: 10 Fragen warten ›») zählt alle Fragen der Runde, die noch nicht beantwortet sind. Das Fenster der Morgen-Runde zeigt aber nur die Fragen, deren Zeit schon da ist (Rundenzeit 07:00, um 06:19 noch nicht). War die eine fällige Frage beantwortet, blieb das Fenster zu und der Tipp tat nichts.
- Jetzt gilt: Ist im Fenster nichts fällig, führt der Tipp auf die Seite der Runde (`#/check/morning`, am Abend `#/check/evening`) mit allen Fragen, die man jetzt schon beantworten kann.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter: die Zeile bleibt, wie sie ist; nur ihr Tipp hat jetzt immer ein Ziel.
- Die Zahl in der Zeile bleibt die Zahl aller offenen Fragen der Runde (so zählt auch die Runden-Karte am Mittag und Abend); sie wird nicht auf «fällig» gekürzt, weil man die übrigen Fragen auf der Seite der Runde auch vor ihrer Zeit beantworten kann.
- Keine Daten, kein Sync, kein api/.

## Entscheide (eigene Datei)
- `docs/decisions/runden-zeile-tipp.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute früh öffnen, vor der Rundenzeit: oben «Runde Morgen: n Fragen warten». Eine Frage beantworten, dann wieder auf die Zeile tippen: die Seite der Morgen-Runde öffnet sich.
