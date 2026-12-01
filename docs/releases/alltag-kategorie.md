# Alltag: Zähneputzen zählt nicht mehr als Sport

PR (Nummer folgt beim Öffnen) · 01.12.2026 · Auftrag: Noah «zähneputzen ist keine sportart»

## Was ist neu
- Bei «Kategorie · Ring» einer Sportart (Aktiv › Meine Sportarten) gibt es eine vierte Wahl: **«Alltag»**.
- Eine Gewohnheit in «Alltag» wird abgehakt und hat ihre Serie, zählt aber nicht als Sport, bringt keine Aktivminuten und keine geschätzte Dauer («ca. 60 Min.») und gilt nicht als Erholung.
- Die Karte «Gestern» auf Heute zeigt sie in einer eigenen Zeile **«Alltag»**, ohne Minuten, und nicht mehr unter «Sport».
- Auswerten (Haken-Verlauf, Wochen der Haken) und der Editor kennen die neue Kategorie mit eigener ruhiger Farbe.

## Was fällt weg oder rutscht tiefer
- Nichts fällt weg. Wer Zähneputzen auf «Alltag» stellt, sieht es nicht mehr unter «Sport» und nicht mehr in den Aktivminuten.

## Selbst entschieden
- Keine automatische Umstellung vorhandener Gewohnheiten (Noah stellt «Zähneputzen» selbst um), siehe `docs/decisions/alltag-kategorie.md`.
- Farbe der Kategorie: das ruhige Grau der Schrift (`--ink-3`), keine neue Farbe.

## Entscheide (eigene Datei `docs/decisions/alltag-kategorie.md`)
- 01.12.2026: Noah, Wahl «Neue Kategorie ‹Alltag›».

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge)
1. Aktiv › Meine Sportarten › Zähneputzen › «Kategorie · Ring» auf «Alltag» stellen, speichern.
2. Heute: Karte «Gestern»: Zeile «Alltag» statt «Sport: Zähneputzen ca. 60 Min.»; die Aktivminuten wachsen nicht.
