# Reparatur Einkehr: nicht geladen heisst nicht leer

PR #2563 · 20.12.2026 · Fund beim Live-Test von Schritt 2 (Thread «Einkehr entlang der ganzen Strecke zeigen»)

## Was ist neu
- Fällt beim Laden ein Stück der Tour aus (Kartenserver besetzt), steht dort keine Warnung «nichts Offenes» mehr und die «Längste Strecke ohne offene Einkehr» zählt es nicht; eine Zeile «Noch nicht geladen: km a–b» mit «Nochmals suchen» sagt es.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Siehe `docs/decisions/einkehr-luecke-laden.md`. Gleicher Speicherplatz `einkehr.<Tour>`, nur das Feld `holes` kommt bei einer unvollständigen Antwort dazu (keine neue Datenart, Version bleibt).
- Seite erklärt sich selbst (die Zeile sagt, was fehlt und was passiert), nichts überladen (nur bei einem ausgefallenen Stück), nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/einkehr-luecke-laden.md`)
- 20.12.2026: Reparatur, selbst entschieden.

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tourenvorschläge › eine lange Tour › «Eine Einkehr unterwegs»: Steht «Noch nicht geladen», gibt es dort keine Warnung «nichts Offenes».
2. «Nochmals suchen» lädt das Stück; danach ist die Zeile weg.
