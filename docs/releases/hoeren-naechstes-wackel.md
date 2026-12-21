# Wackel-Test «Als Nächstes» stabil

21.12.2026 · Reparatur (Koordinator: hoeren-naechstes.spec.js:66 rot auf PR 2607 der Tour-Reise; Thread «Hören und Hörbücher ausbauen»)

## Was ist neu
- Nur der Test: Nach «Ganz nach oben» wartet er, bis die neue Reihenfolge auf dem Gerät gespeichert ist, und lädt erst dann neu. Vorher schnitt das schnelle Neuladen das Speichern manchmal ab.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Keine App-Änderung: Im echten Gebrauch liegt zwischen Ordnen und Neustart viel mehr Zeit als die wenigen Millisekunden des Speicherns. Nichts gelockert, die Erwartungen bleiben gleich.
- Eintrag in `docs/wackelliste.md`.

## Entscheide
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert
