# Stern «Muss» auf der Tour-Seite: in den Kurs für den Edge und zuerst in «Rast suchen»

PR (Nummer folgt) · 31.12.2026 · Auftrag: Noah «7d» (Thread «Verpflegung entlang der Rennstrecke zeigen»; «fortfahren mit teil 4-6» am 31.12.2026)

## Was ist neu
- Jeder Ort der Karte **«Versorgung an der Strecke»** hat einen **Stern**. Ein Tipp macht ihn zu «Muss»; es ist derselbe Stern wie im Routenbuch (Rennen › Routenbuch), nur einmal gespeichert (`orte/sterne.js`), und er reist mit dem Backup.
- Orte mit Stern kommen in die **GPX und den FIT-Kurs für den Garmin Edge**, auch wenn ihre Art unter den Chips nicht gewählt ist; bei zu vielen Punkten bleiben sie zuerst drin (Muss, dann «Wenn ich müde bin», dann «Vielleicht»), und ihr Name beginnt mit einem Zeichen (`!` für «Muss»), wie im Routenbuch. Eine Zeile unter der Liste sagt, wie viele Sterne mitgehen.
- **«Rast suchen»** unterwegs zeigt Orte mit Stern schon seit dem Routenbuch zuerst; der neue Stern der Tour-Seite wird dort ohne weiteres gelesen (gleiche Ort-Nummer aus OpenStreetMap).

## Was fällt weg oder rutscht tiefer
- nichts. Orte ohne Stern verhalten sich wie bisher.

## Selbst entschieden
- Seite erklärt sich selbst: ja, ein Stern pro Zeile (ruhig, nur ein Symbol) und eine Zeile unter der Liste, nichts über dem Inhalt (Content first); nichts überladen: die Zeile steht nur, wenn ein Stern gesetzt ist.
- Der Tipp setzt immer «Muss»; die anderen Stufen («Wenn ich müde bin», «Vielleicht») und die Notiz bleiben im Routenbuch (dort gibt es `StarEdit`). Wenn Noah die Stufen auch auf der Tour-Seite will, ist das eine eigene Frage.
- Der Teil «zuerst in Rast suchen» war schon gebaut (13.12.2026, `live/rast.js`); ich habe nur geprüft und einen Test dazugestellt, dass ein Stern der Tour-Seite dort an erster Stelle landet.
- Der FIT-Kurs nimmt wie bisher höchstens 100 Orte; neu wird dabei nach Stern ausgewählt statt nach km.
- Fertig-Regel: Seite, Absprung und «Gut zu wissen» bestehen schon (`f.routepois`); leerer Zustand und nächster Schritt wie bisher.

## Entscheide (eigene Datei `docs/decisions/stern-tour.md`)
- 31.12.2026: der Stern «Muss» auf der Tour-Seite, mit Vorrang im Kurs (Noah «7d»).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung. Mit diesem Schritt sind alle gebauten Teile von Noahs Wahl durch (8c, Lernen aus der Fahrt, bleibt ungebaut).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tour mit GPX-Strecke: Planen › Strecke › Versorgung suchen, bei einem Ort den Stern antippen.
2. Unter der Liste steht «1 Ort mit Stern kommt zuerst hinein»; GPX und FIT-Kurs enthalten ihn mit «!» davor.
3. Im Routenbuch (Rennen) erscheint derselbe Stern.
