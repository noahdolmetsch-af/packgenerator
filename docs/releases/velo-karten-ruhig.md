# Velo-Karten ruhiger

PR (Nummer folgt) · 07.12.2026 · Auftrag: Noah «5a» (Browser-Rundgang Fund 5, Thread «Bereich Velos und Material verbessern»)

## Was ist neu
- Jede Velo-Karte bei Velos hat nur noch **einen** Knopf: «Pflege öffnen». «Details zeigen», «Problem erfassen» und «Werkstattbesuch erfassen» stehen im ⋯-Menü der Karte (das Menü, das es überall in der App gibt).
- Ist in der Pflege nichts fällig, zeigt die Kachel oben statt einer grossen «0» ein «✓» mit «Pflege: alles in Ordnung». Ist etwas fällig, bleibt die Zahl.
- Fehlt der Kilometerstand und sagt die Pflege es schon («km eintragen»), steht «km nicht erfasst» nicht noch einmal auf der Karte.

## Was fällt weg oder rutscht tiefer
- Die Knöpfe «Details zeigen», «Problem erfassen» und «Werkstattbesuch erfassen» liegen nicht mehr lose auf der Karte, sondern einen Tipp tiefer im ⋯-Menü.
- Die Zeile «km nicht erfasst» entfällt, wo die Pflege dasselbe schon sagt.

## Selbst entschieden
- Die Null wird zu «✓» plus «Pflege: alles in Ordnung» (statt dem langen Text «Alles in Ordnung ✓» in der Kachel), weil die Kachel schmal ist und der Text am Handy umbrechen würde.
- Das ⋯-Menü ist das vorhandene Menü der App (`MoreActions`), keine neue Form.
- Alte «Was ist neu»-Hinweise, die auf die losen Knöpfe zeigten, zeigen jetzt auf das ⋯ der Karte.
- Prüfregel «selbsterklärend, nie überladen, nie schlechter» (07.12.): die Karte hat eine Hauptsache, die drei Nebenaufgaben sind mit Namen und einem Satz im Menü erklärt, nichts ging verloren und nichts steht neu oben; die Kachel sagt in Worten, was die Null nur andeutete.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 07.12.2026: Noah «5a» (`docs/decisions/velo-karten-ruhig.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- Browser-Rundgang Fund 5 (Velo-Karten): umgesetzt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Velos öffnen: jede Karte hat nur «Pflege öffnen» als Knopf.
2. Auf einer Karte «⋯» tippen: «Details zeigen», «Problem erfassen» und «Werkstattbesuch erfassen» stehen dort; «Problem erfassen» öffnet das Fenster für dieses Velo.
3. Oben bei «Dein Stand in Zahlen»: ist nichts fällig, steht «✓ Pflege: alles in Ordnung», sonst die Zahl.
