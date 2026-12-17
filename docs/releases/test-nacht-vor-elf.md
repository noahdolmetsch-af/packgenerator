# Tests: eine kurze Nacht von heute zählt ab 11 Uhr

PR · 17.12.2026 · Auftrag: Koordinator-Hinweis (zwei Handy-Tests auf `main` rot seit PR 2436, «halbe Nacht löst keinen Ruhetag aus»)

## Was ist neu
- Keine Änderung an der App. Vier Browser-Tests (`tagessatz`, `koerper-zeile`, `rennen-hilfe`, `form-klueger`) säen eine kurze Nacht von heute (3 h 55) und erwarten «Ruhetag». Seit PR 2436 zählt eine kurze Nacht von heute vor 11 Uhr nicht (`src/lib/schlaf-vorlaeufig.js`), die Testuhr stand aber auf 9 Uhr. Die Uhr steht jetzt auf 11 Uhr; die Aussage der Tests bleibt gleich.
- Neuer Test in `tagessatz.spec.js`: dieselbe Nacht um 9 Uhr sagt nicht «Ruhetag».

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Uhr verschoben statt den Schlaf auf 5 h oder mehr zu säen: so bleibt der Fall «kurze Nacht plus tiefer HFV» erhalten. Nichts gelockert.

## Entscheide (eigene Datei)
- keine neue; siehe `docs/decisions/nacht-unvollstaendig.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge)
1. Die vier Specs laufen im PR grün (Handy).
