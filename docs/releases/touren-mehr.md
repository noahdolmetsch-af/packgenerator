# Touren: fünf Seiten in der Seitenleiste, der Rest unter «Mehr»

PR NNNN · 07.12.2026 · Auftrag: Noah «1-5a» (06.12.2026 23:40), Navigation Punkt 2

### Was ist neu
- Am Computer zeigt die Seitenleiste von Touren fünf Seiten (Übersicht, Abenteuer, Rennen, Skitouren, Rückblick; im Sommer ohne Skitouren in der Mitte, die Reihenfolge der Jahreszeit bleibt) und eine Zeile «Mehr (4)». Sie klappt Vorlagen, Inspiration, Reise-Links und Werkzeugkasten an Ort und Stelle auf («Weniger» klappt zu). Die Liste steht in `SIDE_RARE` in `src/lib/nav.js`, die Zeile in `src/lib/nav/SideBar.svelte`.
- Steht man auf einer dieser vier Seiten, bleiben sie offen und die Zeile fehlt: die offene Seite ist nie versteckt.
- Am Handy bleibt alles wie es ist (Reiterzeile, eigenes «Mehr»-Fenster), alle Adressen bleiben.

### Was fällt weg oder rutscht tiefer
- Vorlagen, Inspiration, Reise-Links und Werkzeugkasten stehen in der Seitenleiste erst nach einem Tipp auf «Mehr (4)». Sie sind weiter über die Suche, die Karte der App und ihre Adressen erreichbar.

### Selbst entschieden
- Die vier seltenen Seiten stehen fest in der Liste `SIDE_RARE` (statt «die letzten vier»), weil die Reihenfolge je nach Jahreszeit wechselt.
- Die Zeile merkt sich nur in dieser Sitzung, ob sie offen ist.
- Tests: `placetab.js` (`viaTab`, `tapTab`) öffnet am Computer zuerst «Mehr», wenn ein Reiter dahinter steht; `velo-problem-diktat-suche.spec.js` tippt «Mehr (4)» vor «Vorlagen». Kein Test wurde gelockert.

### Entscheide (eigene Datei `docs/decisions/touren-mehr.md`)
- 07.12.2026: Noah «1-5a» (Punkt 2 «a»).

### Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

### Prüfschritte (nach dem Merge)
1. Am Computer Touren öffnen: in der Seitenleiste fünf Seiten und «Mehr (4)»; antippen: Vorlagen, Inspiration, Reise-Links, Werkzeugkasten erscheinen; «Weniger» klappt zu.
2. «Vorlagen» öffnen: die vier Seiten bleiben sichtbar, «Vorlagen» leuchtet.
3. Am Handy: Reiterzeile und «Mehr»-Fenster wie vorher.
