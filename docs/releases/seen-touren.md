# Neue Seen am Weg (Tourenvorschläge)

PR (Nummer folgt) · 23.12.2026 · Auftrag: Noah «1a 2b 3a 4b 5a und c» (Thread «Seen-Challenge und Sammeln in der App»), Schritt 2 von 4

## Was ist neu
- Jede Tourenkarte in den Tourenvorschlägen nennt die Seen an ihrem Weg, an denen du noch nicht warst («Neue Seen am Weg: A, B +1»).
- Die Tourseite hat die Liste «Seen am Weg» mit km und «Neu für dich» oder «Schon erreicht», dazu einen Link nach Neuland › Seen.
- Neuer Filter «Mit neuem See» in der Gruppe «Neuland»: nur Touren mit einem noch nicht erreichten See.
- Ein See gilt als erreicht nach derselben Regel wie in Neuland: eine Fahrt kommt bis auf 300 m an sein Ufer.

## Was fällt weg oder rutscht tiefer
- nichts. Die Zeile steht bei den anderen Zeilen der Karte, die Liste unter «Neuland auf dieser Tour».

## Selbst entschieden
- Keine neue Funktion im Katalog: das ist eine Erweiterung von «Tourenvorschläge › Neuland auf dieser Tour» (eigene Karte `f.seenziel` bleibt die Funktion der Seen); die Beschreibung steht in der Zeile von app-stand.md.
- Keine Seen-Punkte auf der Karte der Tour (die Karte zeigt weiter Pässe und Gipfel): das hätte die Kartenzeichnung berührt und ist nicht nötig, um zu sehen, welche Seen am Weg liegen.
- Die kleinen Weiher zählen hier nicht, solange du sie in Neuland nicht eingeschaltet hast; es wird nur gezeigt, was auch in Neuland sichtbar ist.

- Reparatur aus Schritt 1: der Test «Jede Funktion höchstens 3 Tipps von Heute» fand «Ziel: alle Seen» (`#/neuland?c=lakes`) nur zufällig; sie hat jetzt eine Kachel in «Alles hier» auf der Seite Touren (zwei Tipps von Heute).

## Entscheide (eigene Datei `docs/decisions/seen-touren.md`)
- 23.12.2026: Wahl «2b», siehe Datei.

## Stand im Plan (roadmap.md / vorhaben.md)
- Seen-Challenge: Schritt 2 von 4 (Schritt 3 unbekannte Seen und Seen-Runde, 4 gleiche Behandlung für andere Sammlungen).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Tourenvorschläge öffnen: eine Tour an einem See zeigt «Neue Seen am Weg».
2. Filter «Mit neuem See» wählen: die Zahl der Touren sinkt.
3. Eine Tour öffnen: unter «Neuland auf dieser Tour» steht «Seen am Weg» mit den km.
