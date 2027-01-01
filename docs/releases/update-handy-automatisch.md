# Neue Version kommt am Handy von selbst

PR folgt · 31.12.2026 · Auftrag: Noah «Updates auf dem Handy automatisch laden (wie auf dem Computer)» (Thread «Updates am Handy automatisch laden»)

## Was ist neu
- Die App holt eine neue Version schon, wenn sie aus dem Blick geht (Bildschirm aus, andere App). Kommst du nach mindestens zwei Minuten zurück, ist die Version gespeichert und schaltet sich ein, bevor du etwas antippst. Vorher wurde sie erst beim Zurückkommen geholt, brauchte Sekunden, und bis dahin hattest du getippt: dann blieb sie liegen.
- Beim Start wartet die App auf eine Version, die noch gespeichert wird, solange du nichts angetippt hast.
- Ich › Hilfe › Version: hält etwas das Laden zurück (Hörstück, Fahrt), steht ein Satz dazu statt für immer «wird geladen …».

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Reparatur ohne Frage (Regel 4a vom 21.12.2026): Die Pause von zwei Minuten und «eine Seite in Benutzung lädt nie neu» bleiben unverändert.
- Ich konnte nicht auf Noahs Samsung prüfen. Die Ursache ist aus dem Code abgeleitet (Zeitgeber im Hintergrund eingefroren, Version zu spät gespeichert); Tests mit gespielter Uhr und der Browsertest der Zeile belegen das neue Verhalten.
- Neuer Satz in der Zeile, kein neuer Block (Content first).

## Entscheide (eigene Datei `docs/decisions/update-handy-automatisch.md`)
- 31.12.2026: Version im Hintergrund holen, Pause und Regel «nie neu laden in Benutzung» bleiben.

## Stand im Plan (roadmap.md / vorhaben.md)
- keiner betroffen

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Handy: App öffnen, Bildschirm aus, mindestens zwei Minuten warten, wieder öffnen: «Version … auf diesem Gerät» in Ich zeigt die neue Nummer, ohne dass du «Neueste laden» tippst (gilt ab der übernächsten Version, weil diese erst die neue Regel mitbringt).
2. Ich › Hilfe › Version während ein Hörstück läuft: der Satz zum Zurückhalten steht da.
