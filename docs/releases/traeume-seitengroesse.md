# Träume: zugeklappte Teile bauen ihren Inhalt erst beim Öffnen

PR · 04.12.2026 · Auftrag: Koordinator, main war rot (Test «Seitengrösse», Thread «Mehr schwere MTB-Touren»)

## Was ist neu
- Nichts Sichtbares geändert, nur gebaut wird weniger: Die Seite Träume baute 2534 Elemente (Budget 2470, seit PR 2009 «Platz am Computer» zu viel). «Erfüllte Träume» und «Arten der Tour» sind zugeklappt und bauen ihren Inhalt jetzt erst, wenn man sie öffnet (rund 150 Elemente weniger). Das Budget in `tests/seitengroesse-budget.json` bleibt unverändert.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur die zwei zugeklappten Teile: Ein Test (`erfuellte-traeume.spec.js`) öffnet sie vor dem Lesen, die Zahl in der Kopfzeile von «Erfüllte Träume» bleibt sichtbar.

## Entscheide (eigene Datei `docs/decisions/`)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
