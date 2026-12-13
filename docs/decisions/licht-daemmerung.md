# Licht und Dämmerung bei den Tourenvorschlägen

- 12.12.2026 (Noah «1-5a» auf die fünf Ausbau-Ideen, Idee 5): Endet der beste Start einer Tour nach Sonnenuntergang, sagt die Tourseite es mit einer Zeile.
- Selbst entschieden: Gerechnet wird mit dem vorhandenen Stundenwetter des Startpunkts (`bestWindows`, `darkAfter` in `src/lib/wetter/kern.js`, `lightDay` in `src/lib/wetter/licht.js`); es gibt keine neue Anfrage und nichts wird gespeichert. Die Zeile zeigt nur den besten Tag, nicht jeden. Die Packliste hat die Gruppe «Licht» schon (kommt bei Fahrten ins Dunkle); diese Zeile macht ihren Grund vor dem Planen sichtbar.
