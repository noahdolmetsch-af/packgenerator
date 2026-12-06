# Kopf-Wächter: «Was mir gut tut» mit Gruppe offen ist dieselbe Seite

Auftrag: Reparatur auf Bitte des Bündlers (Kopf-Wächter rot in PR 2115, e2e-part 3, Fall von PR 2101 «Was mir gut tut: geordnet, kürzer, ehrlicher»). Nichts Sichtbares in der App geändert, nur der Wächter.

## Was ist neu
- `tests/e2e/kopf-waechter.spec.js`: `#/me/wohl` und `#/me/wohl?offen=jahr` stehen in `GLEICHE_SEITE`. Seit PR 2101 klappt `?offen=jahr` (und `?offen=probieren`) nur eine zugeklappte Gruppe derselben Seite auf; Foto-Gruss, Neuland-Zeile und Fundliste verlinken so. Der grosse Titel ist darum derselbe, und der Wächter hielt das für zwei Seiten mit demselben Titel.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Eintrag in `GLEICHE_SEITE` statt in `TITEL_OFFEN`: es ist kein offenes Problem der Seite, sondern eine Ansicht derselben Seite (wie `?thema=` bei Inspiration). Der Wächter wird nicht gelockert: zwei verschiedene Seiten mit demselben Titel melden sich weiter.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts Sichtbares geändert. Der Wächter `kopf-waechter.spec.js` läuft in der vollen Prüfung grün durch.
