# Fehlt ein Teil der App nach einer neuen Version, lädt sie frisch

PR folgt · 31.12.2026 · Auftrag: Noah (Foto der Fehlerseite auf Heute, Thread «Updates am Handy automatisch laden»)

## Was ist neu
- Zeigt die App nach einer neuen Version «Failed to fetch dynamically imported module …», lädt sie sich einmal frisch aus dem Internet, statt die Fehlerseite stehen zu lassen. Deine Daten bleiben. Bisher galt das nur für das Öffnen einer ganzen Seite, nicht für ein Fenster auf Heute.
- Höchstens einmal pro Minute, nie während einer Fahrt oder eines Hörstücks. Klappt es nicht, bleibt die Fehlerseite mit «Neueste Version laden».

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Reparatur ohne Frage; keine sichtbare Änderung ausser, dass die Fehlerseite in diesem Fall nicht mehr stehen bleibt (ein Bild gibt es dafür nicht).
- Gleiche Sperre wie bisher (`lazy.reloadedAt`, eine Minute), damit es nie schleift.

## Entscheide (eigene Datei `docs/decisions/teil-fehlt-neu-laden.md`)
- 31.12.2026: bei jedem fehlenden Teil einmal frisch laden.

## Stand im Plan (roadmap.md / vorhaben.md)
- keiner betroffen

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Nach einer neuen Version die App offen lassen und auf Heute ein Fenster öffnen (zum Beispiel beim Abhaken «Einplanen»): kein «Hier ist etwas schiefgelaufen», sondern kurz Neuladen.
