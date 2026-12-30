# Kopf-Wächter: «Träume und Wünsche» ist eine Seite

Reparatur ohne sichtbare Änderung (Bündler und Koordinator 30.12.2026: Handy-Teil 2 war seit PR 2790 rot und traf fremde PRs).

## Was ist neu
- `tests/e2e/kopf-waechter.spec.js` kennt `#/me/ideen` und `#/trips/dreams` jetzt als dieselbe Seite (Liste `GLEICHE_SEITE`). Seit PR 2790 tragen beide denselben Titel «Träume und Wünsche» und dieselbe Reiterzeile «Alle · Träume · Wunschliste · Ideen» (Noah «1a» 30.12.2026); der Titel-Wächter meldete sie darum als zwei Seiten mit gleichem Titel.
- Der Wächter ist damit nicht gelockert: die Regel «zwei verschiedene Seiten tragen nie denselben Titel» gilt weiter, die beiden Adressen sind nach Noahs Entscheid eine Seite. Vorher rot, nachher grün (lokal mit `KOPF_ONLY`).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Der Eintrag in `GLEICHE_SEITE` statt `TITEL_OFFEN`, weil es kein offenes Problem ist, sondern eine gewollte Seite. Lehre: ein PR, der Titel oder Reiter zweier Seiten angleicht, lässt auch `kopf-waechter.spec.js` laufen (`KOPF_ONLY=#/adresse1,#/adresse2`).

## Entscheide (für decisions)
- keine neuen (Entscheid: `docs/decisions/traeume-zusammenlegen.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts
