# Hilfe-Wächter: die verschachtelte Seitenleiste zählt als Weg weiter

PR 2150 · 06.12.2026 · Reparatur zu «Auswerten: eine Ebene am Computer» (PR 2147, Noah «ja» 06.12.2026 18:20)

### Was ist neu
- Nichts Sichtbares geändert, nur der Test `tests/e2e/hilfe-waechter.spec.js` («ein Ausgang auf jeder Adresse»): Am Computer stehen die Seiten des offenen Reiters in Auswerten verschachtelt in der Seitenleiste (`data-side-subs`), die Chipreihe im Inhalt fehlt. Der Wächter zählt diese Liste jetzt als Weg weiter, sonst meldete er für `#/heatmap`, `#/jahr`, `#/gelernt`, `#/flow/ideen`, `#/me/weight`, `#/me/wohl` «kein Weg weiter».

### Was fällt weg oder rutscht tiefer
- Nichts.

### Selbst entschieden
- Der Test wird nicht gelockert: eine Seite ohne jeden Link im Inhalt und ohne Seitenleisten-Liste fällt weiter durch. Die Liste der Seitenleiste zählt nur, wenn sie sichtbar ist und auf eine andere Adresse führt.
- Gleiche Zeile gilt für spätere Orte mit eine Ebene (Woche, Velos und Material, Touren › Abenteuer).

### Entscheide
- Keine neuen; folgt aus `docs/decisions/auswerten-eine-ebene-computer.md`.

### Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.
