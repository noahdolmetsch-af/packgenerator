# Touren-Übersicht: die Strecke bleibt am Tourtag sichtbar

PR #<Nummer> · 20.12.2026 · Auftrag: Noah «karten nicht mehr sichtbar» (Thread «Karten auf der Touren-Übersicht reparieren»)

## Was ist neu
- Eine Tour an ihrem Tag («Unterwegs · Tag 1») zeigt in «Geplant» wieder ihre Strecke (Form, Profil wenn vorhanden).
- Eine Strecke ohne Höhenprofil (Skiroute) nennt neben der Form km, Hm und den höchsten Punkt.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Zahlenzeile statt leerer Fläche bei Strecken ohne Profil; dieselben Wörter wie die Zeile unter dem Profil.
- Selbsterklärend geprüft: die Karte wird nicht voller als eine Karte mit Profil, nichts ist schlechter.

## Entscheide
- `docs/decisions/karten-touren-uebersicht.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung (Reparatur)

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Übersicht öffnen.
2. Eine Tour mit Strecke, die heute beginnt, zeigt in «Geplant» ihre Form.
3. Eine Skitour mit Strecke zeigt neben der Form «… km · ↑ … Hm · höchster Punkt … m».
