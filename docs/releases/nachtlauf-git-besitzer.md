# Nachtlauf: git darf den Ordner im Container lesen

PR 2070 · Auftrag: Noah 05.12.2026 «1a 2a 3a» (Nachtlauf wieder grün machen, Thread «Wackel-Tests zuverlässig machen»). Nichts Sichtbares geändert, nur Prüfung.

## Was ist neu
- `volle-pruefung.yml` (Browsertests, Gesamttest, Ausprobieren) und `impeccable-nacht.yml` (Teil mit Browsern) laufen im Playwright-Container, als anderer Benutzer als der Besitzer des Ordners. `git` lehnt den Ordner dann als «dubious ownership» ab, und `scripts/news.mjs` fängt den Fehler still ab (`stdio: ignore`). Folge: Kein Update bekommt eine PR-Nummer, und `update-doku.spec.js:15` («some update has a decision file») ist in beiden Projekten jede Nacht rot. `actions/checkout` trägt den Ordner nur in ein vorübergehendes HOME ein (im Log: «Temporarily overriding HOME … safe directory»), `deploy.yml` setzt ihn deshalb selbst. Jetzt tut es jeder Container-Teil direkt nach dem Auschecken.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Derselbe Befehl wie in `deploy.yml:112`; nichts am Test gelockert.
- Nicht geprüft werden kann das lokal (der Fehler gibt es nur im Container); Prüfung: Nachtlauf von Hand starten und `update-doku.spec.js` ansehen.

## Entscheide (für decisions.md)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts Sichtbares geändert, nur Prüfung. Im nächsten Nachtlauf (oder nach einem Lauf von Hand): `update-doku.spec.js` grün in beiden Projekten.
