# Reparatur: «Fehlt noch» nennt das Wetter, solange es nur die Monatsschätzung ist

22.12.2026 · Koordinator-Hinweis (Wackel-Thread fand `einetour.spec.js:62`, 4 von 30 rot), Noah «a» 22.12. 10:34: Reparatur von main geht vor

- Seit PR 2618 trägt die Packseite das Wetter nach dem Monat selbst ein (`wxFrom: 'month'`). Dadurch wurde aus «Fehlt noch: Wetter und Strecke» nur noch «Fehlt noch: Strecke».
- Die Monatsschätzung ist keine Vorhersage und keine Wahl der Person: `missingOf` (`src/lib/touren/tourstep.js`) nennt das Wetter weiter, bis es eine Vorhersage oder eine Handwahl (`wxTouched`) ist.
- Der Test `einetour.spec.js` bleibt unverändert.
