# Zurück zu Heute bleibt an deiner Stelle (auch vom Symbol aus)

Nachbesserung zu PR #1951 (Zurück an dieselbe Stelle) · 01.12.2026 · Auftrag: Noah (Thread «Sichtbares Neuladen und Scroll-Sprünge beheben»)

## Was ist neu
- Die App vom Symbol startet mit der blossen Adresse ohne «#» (`start_url`). Für diese Adresse merkte sich die App die Stelle gar nicht (ein leerer Schlüssel zählte als «nichts merken»): «Zurück» zu Heute stand nach einem Schritt vorwärts oben. Jetzt ist die blosse Adresse dasselbe wie «#/» (Heute) und wird gemerkt (`keyOf` in `src/lib/nav/scrollmem.js`).
- Gefunden beim Live-Test von #1951 auf der echten Seite: von «#/» aus stimmte es, von der blossen Adresse nicht.

- Reparatur des roten Live-Checks nach #1951: Der Service-Worker schaltet nur ein, wenn er kein sichtbares Fenster sieht; ein Test-Browser gilt für ihn immer als sichtbar, darum blieb die neue Version in `tests/e2e/live/update.spec.js` (zwei Tests) «wartend». Neuer Test-Haken: die Nachricht trägt `unseen: true`, aber nur, wenn ein Test `window.__PG_QUIET_MS__` setzt (`src/lib/swupdate.js`, `public/update-sw.js`); in der Anwendung ändert sich nichts. Der Live-Check läuft erst nach dem Merge, deshalb zeigte ihn die PR-Prüfung nicht.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Keine Bilder: am Aussehen ändert sich nichts, nur wo die Seite nach «Zurück» steht.

## Entscheide
- 01.12.2026: blosse Adresse = Heute (`docs/decisions/zurueck-stelle-symbol.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Die App über das Symbol öffnen, auf Heute bis zur Mitte scrollen, einen Link antippen, «Zurück»: derselbe Block steht in der Mitte.
