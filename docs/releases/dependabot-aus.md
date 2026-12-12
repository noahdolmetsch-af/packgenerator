# Dependabot und Auto-Merge aus

PR #<Nummer> · 07.12.2026 · Auftrag: Noah «jetzt ausschalten» (Thread «App bis 21.12. fertig und wartungsfrei machen»)

## Was ist neu
- Nichts Sichtbares in der App. GitHub schlägt keine Bibliotheks-Updates mehr vor, und nichts wird mehr von selbst zusammengeführt. Die App bleibt, wie sie ist.

## Was fällt weg oder rutscht tiefer
- Die täglichen Bibliotheks-Updates von Dependabot (04:00 Zürich) und der Auto-Merge dazu. Sie ändern die App nicht mehr von selbst; ein Update macht jetzt nur noch jemand von Hand.

## Selbst entschieden
- Die Doku (`docs/technik-handbuch.md`, `docs/notfall-handbuch.md`) sagt jetzt, dass Dependabot aus ist. `vercel.json` und `scripts/news.mjs` bleiben unverändert (harmlos, alte Merges behalten ihren Titel).
- Es sind keine Dependabot-PRs offen; es wird nichts geschlossen.
- Ein reiner Workflow-PR ist «schwer» (`scripts/ci-scope.mjs`): er braucht am Schluss das Label «voll».

## Entscheide (eigene Datei `docs/decisions/dependabot-aus.md`)
- 07.12.2026: Dependabot und Auto-Merge aus (nach dem 21.12. schaut niemand mehr zu).

## Stand im Plan (roadmap.md / vorhaben.md)
- Wartungsfrei bis 21.12.: erster Schritt von Frage 3 erledigt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. GitHub › Repository › Insights › Dependency graph › Dependabot: keine Konfiguration mehr.
2. GitHub › Actions: «Dependabot auto-merge» läuft nicht mehr.
3. App öffnen: unverändert.
