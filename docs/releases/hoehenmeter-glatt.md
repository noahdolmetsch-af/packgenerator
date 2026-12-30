# Höhenmeter aus geglätteten Höhen

PR folgt · 29.12.2026 · Auftrag: Noah «a) Glätten, für alle Strecken» (Thread «Rennen-Bereich mit impeccable testen»)

## Was ist neu
- Beim Laden einer Streckendatei (Tour oder Rennen) zählt die App die Höhenmeter aus geglätteten Höhen: kein Mitzählen von GPS-Zittern mehr. La Gloria zeigt etwa 7 600 statt 13 685 Höhenmeter.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Aufgezeichnete Fahrten und schon gespeicherte Strecken behalten ihre Zahlen (nur neu geladene Dateien rechnen neu).
- Selbstprüfung: die Seiten bleiben gleich, nur die Zahl stimmt besser.

## Entscheide (eigene Datei `docs/decisions/hoehenmeter-glatt.md`)
- 29.12.2026: Höhenmeter aus geglätteten Höhen (Noah «a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts betroffen

## Prüfschritte (nach dem Merge auf der echten Seite)
1. La Gloria: Rennen › Vorbereiten, die drei GPX-Dateien laden: Höhenmeter etwa 7 600.
