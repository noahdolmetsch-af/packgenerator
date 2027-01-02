# Alle Vorschläge unter einem Dach

PR folgt · 02.01.2027 · Auftrag: Noah «1-5a» (Frage 2a «Vorschläge unter einem Dach», Thread «Alle Tourenvorschläge unter ein Dach bringen»)

## Was ist neu
- Eine Reihe mit fünf Umschaltern steht oben auf jeder Seite des Bereichs Touren › Abenteuer › Vorschläge: **Für heute · Mountainbike · Skitouren · Runde · Neues** (`src/lib/vorschlaege/Bereich.svelte`).
- «Für heute» ist die bisherige Seite «Als Nächstes» (die Woche mit dem besten Tag und «Los»), «Neues» sind die «Neuen Gemeinden», «Runde» öffnet das Fenster «Runde für mich» auf jeder dieser Seiten.
- Alle alten Adressen bleiben gültig und leuchten ihren Umschalter. In der Seitenleiste und am Handy leuchtet dafür «Vorschläge» unter Abenteuer.

## Was fällt weg oder rutscht tiefer
- Der Chip «Als Nächstes» unter Abenteuer (→ Umschalter «Für heute» unter Vorschläge; Suche findet «Als Nächstes» weiter).
- Der Umschalter «Mountainbike | Skitouren» (`SportWahl.svelte`) und der Chip «Runde für mich» unter den Tourenvorschlägen (→ in der neuen Reihe).
- «Träume und Wünsche» leuchtet nicht mehr für «Neue Gemeinden».

## Selbst entschieden
- **Selbsterklärend-Prüfung:** Eine Reihe statt zwei Stellen für dasselbe; jede Seite sagt oben, wo man ist; nichts kam dazu ausser der Reihe selbst, drei Dinge sind aufgegangen; nichts ist schlechter (alte Adressen, Suche, Rechnungen unverändert).
- «Runde» ist ein Fenster, keine Seite (das Fenster ist gut getestet, Noah hat den Weg schon); es leuchtet deshalb nie.
- Die Skiseite liegt ganz unter «Vorschläge» (Noah «b» 02.01.2027; ersetzt seinen Entscheid Klicktest B6 vom 18.12.2026): die Seitenleiste springt beim Umschalten nicht mehr, der Reiter «Skitouren» zeigt nur noch die Tour-Vorbereitung.
- Die Seite «Für heute» heisst jetzt auch so (Regel: eine Seite heisst wie ihr Umschalter); «Neue Gemeinden» behält ihren Seitennamen.
- Die Umschalter sind Tasten mit «gedrückt»-Zustand wie vorher «Mountainbike | Skitouren» (`data-vs-sport-btn` bleibt).

## Entscheide (eigene Datei `docs/decisions/vorschlaege-ein-dach.md`)
- 02.01.2027: Vorschläge sind ein Bereich mit fünf Umschaltern (Noah «2a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Skizze «Tourenplanung: der ideale Ablauf»: Paket B (Vorschläge unter einem Dach) gebaut; Tour-Seite, Heute, Rückweg und Touren-Eingang sind andere Pakete.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Abenteuer › Vorschläge öffnen: oben die Reihe «Für heute · Mountainbike · Skitouren · Runde · Neues», «Mountainbike» ist hell.
2. «Für heute» tippen: die Woche mit dem besten Tag; «Neues» tippen: Neue Gemeinden; «Skitouren» tippen und zurück zu «Mountainbike».
3. «Runde» tippen: das Fenster «Runde für mich» öffnet, die Seite dahinter bleibt.
