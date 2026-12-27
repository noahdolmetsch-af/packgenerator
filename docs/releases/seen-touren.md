# Neue Seen am Weg, unbekannte Seen in der Nähe und Seen-Runde

PR (Nummer folgt) · 23.12.2026 · Auftrag: Noah «1a 2b 3a 4b 5a und c» (Thread «Seen-Challenge und Sammeln in der App»), Schritte 2 und 3 von 4 (ein PR, Noah «Ja, in denselben PR» 23.12.2026)

## Was ist neu
- Jede Tourenkarte in den Tourenvorschlägen nennt die Seen an ihrem Weg, an denen du noch nicht warst («Neue Seen am Weg: A, B +1»).
- Die Tourseite hat die Liste «Seen am Weg» mit km und «Neu für dich» oder «Schon erreicht», dazu einen Link nach Neuland › Seen.
- Neuer Filter «Mit neuem See» in der Gruppe «Neuland»: nur Touren mit einem noch nicht erreichten See.
- Ein See gilt als erreicht nach derselben Regel wie in Neuland: eine Fahrt kommt bis auf 300 m an sein Ufer.
- Neuland › Seen: unter der Karte «Ziel: alle Seen» die Liste «Unbekannte Seen in der Nähe»: die Seen im Umkreis von 60 km um dein Zuhause, an denen du noch nicht warst, die nächsten zuerst (fünf, «Alle n» zeigt den Rest), mit Kanton, km von zuhause und Höhe.
- Knopf «Seen-Runde»: die App fragt den freien Velo-Router einmal nach einer Runde ab Zuhause an zwei oder drei unbekannten Seen vorbei (wie «Runde für mich»); als Tour planen, GPX für den Garmin, «Andere Seite» dreht die Richtung um.
- Ohne Heimatort gibt es einen Knopf, der ihn setzt; ohne unbekannten See in der Nähe steht ein Satz statt der Liste.

## Was fällt weg oder rutscht tiefer
- nichts. Die Zeile steht bei den anderen Zeilen der Karte, die Liste unter «Neuland auf dieser Tour».

## Selbst entschieden
- Keine neue Funktion im Katalog: das ist eine Erweiterung von «Tourenvorschläge › Neuland auf dieser Tour» (eigene Karte `f.seenziel` bleibt die Funktion der Seen); die Beschreibung steht in der Zeile von app-stand.md.
- Keine Seen-Punkte auf der Karte der Tour (die Karte zeigt weiter Pässe und Gipfel): das hätte die Kartenzeichnung berührt und ist nicht nötig, um zu sehen, welche Seen am Weg liegen.
- Die kleinen Weiher zählen hier nicht, solange du sie in Neuland nicht eingeschaltet hast; es wird nur gezeigt, was auch in Neuland sichtbar ist.

- Die Runde nimmt den nächsten unbekannten See (bis 40 km) und dann den jeweils nächsten unbekannten innerhalb 14 km, höchstens drei; so zickzackt sie nicht.
- Die Liste zeigt dieselben Seen wie die Karte (kleine Weiher nur, wenn sie eingeschaltet sind).
- Das Fenster der Runde ist das bestehende (`SpotRoundSheet.svelte`), nur mit mehreren Stationen; keine zweite Fensterart.
- Fertig-Regel: Seite (`f.seenrunde`), Absprung (die Liste steht gleich unter der Ziel-Karte der Seen), Gut zu wissen, leere Ansicht (kein Heimatort / kein unbekannter See), nächster Schritt (das Fenster plant die Tour), app-stand.
- Graue Punkte auf der Karte: die Karte von Neuland zeigt die offenen Seen schon grau, es gab nichts zu ändern.
- Reparatur aus Schritt 1: der Test «Jede Funktion höchstens 3 Tipps von Heute» fand «Ziel: alle Seen» (`#/neuland?c=lakes`) nur zufällig; sie hat jetzt eine Kachel in «Alles hier» auf der Seite Touren (zwei Tipps von Heute).

## Entscheide (eigene Datei `docs/decisions/seen-touren.md`)
- 23.12.2026: Wahl «2b», siehe Datei.

## Stand im Plan (roadmap.md / vorhaben.md)
- Seen-Challenge: Schritte 2 und 3 von 4 (ein PR, Noah «Ja, in denselben PR» 23.12.2026) (Schritt 3 unbekannte Seen und Seen-Runde, 4 gleiche Behandlung für andere Sammlungen).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Tourenvorschläge öffnen: eine Tour an einem See zeigt «Neue Seen am Weg».
2. Filter «Mit neuem See» wählen: die Zahl der Touren sinkt.
3. Eine Tour öffnen: unter «Neuland auf dieser Tour» steht «Seen am Weg» mit den km.
