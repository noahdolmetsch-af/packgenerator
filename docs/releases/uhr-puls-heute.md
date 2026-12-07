# Puls der Uhr auf «Letzte Aktivität»

Auftrag: Noah 07.12.2026 («alle Daten von Fitbit laden und sinnvoll integrieren»; Antworten «1a 2a 3a 4a 5a», dies ist Teil 1a und 4a; Thread «Fitbit-Einheiten mit Puls»).

## Was ist neu
- Die Karte «Letzte Aktivität» auf Heute zeigt bei einem Training, das nur die Fitbit-Uhr aufgezeichnet hat (zum Beispiel ein Lauf in der Halle), die Zeit in den Pulszonen als Balken, die Zone mit der längsten Zeit und eine lesbare Pulskurve (Puls-Skala links, die fünf Zonen als Farbbänder, Ø als gestrichelte Linie, Minuten unten; ein Tipp, Ziehen oder die Pfeiltasten zeigen den genauen Wert «Minute 5: Puls 122, Zone 2», in Ruhe steht «Ø 138 · Max 172»; Noah 07.12.2026 «grafik muss besser sein. und anklickbar»), dazu die Minuten pro Zone. Neu: `src/lib/home/UhrPuls.svelte`, `src/lib/home/UhrPulsKurve.svelte`, dieselben Daten wie die Seite der Uhr-Einheit (Kurve vom Server, auf dem Gerät gemerkt); nichts Neues wird gespeichert.
- Die Strecke einer Uhr-Einheit (`exKm`) steht jetzt als Zahl neben Zeit und Ø Puls (`tilesOf` in `src/lib/home/letzte.js`).
- Hat eine Strava-Aktivität keinen Puls, die Uhr aber dieselbe Einheit mitgeschrieben (Regel «dieselbe Einheit» aus `flow/dieselbe.js`), nimmt die Karte den Puls der Uhr und schreibt klein «Puls von der Uhr» dazu. Strava bleibt die gezeigte Einheit (Noah 27.11.2026 «a»).

## Was fällt weg oder rutscht tiefer
- Nichts. Die Zeile kommt unter die Zahlen, über «Letztes Mal»; PR 2178 («App reagiert auf jeden Haken») setzt seine Zeile oberhalb davon.

## Selbst entschieden
- Selbsterklärend / nicht überladen / nicht schlechter: ein Balken und eine kleine Kurve auf einer bestehenden Karte, nur wenn die Uhr einen Puls hat; sonst nichts.
- Bei Strava mit Ergänzung nur auf der Karte von Heute; die Seite der Strava-Aktivität bleibt vorerst wie sie ist (spätere Stufe).
- Gibt es mehrere Uhr-Einheiten zur selben Fahrt, gilt die längste.

## Entscheide
- `docs/decisions/uhr-puls-heute.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert. Die Teile 2a (Zwischenzeiten und Zonenminuten pro Training) und 3a (persönliche Pulszonen, Aktivminuten) folgen als eigene Daten-PRs.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute öffnen: Die Karte «Letzte Aktivität» zeigt deinen Lauf von heute mit Strecke, Balken der Pulszonen und kleiner Kurve.
2. Bei einer Zwift-Fahrt ohne Strava-Puls steht der Puls der Uhr mit «Puls von der Uhr».
