# Skitouren: Kleinigkeiten nach dem Klicktest

PR · 19.12.2026 · Auftrag: Koordinator «Kleinigkeiten entscheidet der Thread selbst» (Thread «Skitour online als Nutzer durchklicken»), offene Punkte B8 (Breite am Computer), C16 (Kartenausschnitt), C13 (Suche)

## Was ist neu
- **Die Seite einer Skiroute nutzt am Computer die ganze Breite** (B8): links Bild, vier Zahlen, Hinweis und Knöpfe (sie bleiben beim Scrollen im Blick), rechts «Der Anstieg», «Warum dieser Vorschlag?», Zeit, Berg, Wetterzahlen; Links und Quellen darunter über die ganze Breite. Auf dem Handy bleibt es eine Spalte in der bisherigen Reihenfolge (`.rp` in `SkiVorschlaege.svelte`, `.wide` in `Vorschlaege.svelte`).
- **Die kleinen Kartenbilder in den Gruppen** (C16) lassen mehr Rand um die Linie und haben grössere Marken: Start-Ring und Gipfel-Dreieck liegen frei vom Rand.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- C13 (Suche «Skitour» findet «Hören»): keine Änderung. Die Hör-Seite führt Skitouren als Themenreihe, der Treffer steht nach den drei Ski-Seiten und ist richtig.
- Selbst-erklärend geprüft: nur Anordnung am Computer und mehr Rand an den kleinen Karten; nichts Neues über dem Inhalt, nichts schlechter geworden.
- Keine Datenänderung.

## Entscheide (eigene Datei `docs/decisions/skitour-kleinigkeiten.md`)
- 19.12.2026: Koordinator, Kleinigkeiten entscheidet der Thread.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Computer eine Skiroute in den Tourenvorschlägen öffnen: links Bild und Zahlen, rechts der Anstieg; beim Scrollen bleibt der linke Teil im Blick. Am Handy eine Spalte wie bisher.
2. In der Liste der Skitouren-Vorschläge die kleinen Karten ansehen: Start-Ring und Gipfel-Dreieck frei vom Rand.
