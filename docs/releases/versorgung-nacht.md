# Nacht auf der Tour: «24 h offen» und «zu, wenn du ankommst»

PR (Nummer folgt) · 31.12.2026 · Auftrag: Noah «5d» (Thread «Verpflegung entlang der Rennstrecke zeigen»; «fortfahren mit teil 4-6» am 31.12.2026)

## Was ist neu
- Bringt dich der Plan nachts (22 bis 6 Uhr, nach Start und Tempo der Tour) auf die Strecke und es gibt Orte mit Öffnungszeiten «24/7» oder «00:00-24:00», zeigt die Karte **«Versorgung an der Strecke»** unter den Arten-Chips einen Chip **«24 h offen N»**. Tippst du ihn, bleiben nur diese Orte (innerhalb der gewählten Arten).
- Orte, die **zu sind, wenn du ankommst** (Öffnungszeiten gegen die geplante Ankunft, wie bisher in der Liste), sind jetzt auch auf der **Tourenkarte** und im **Höhenprofil** markiert: leerer Punkt mit rotem Ring, in der Liste der Stopps «zu, wenn du ankommst». Das Profil erklärt es in der Farbenzeile.

## Was fällt weg oder rutscht tiefer
- nichts. Am Tag erscheint der Chip nicht und nichts ist als «zu» markiert, was offen ist.

## Selbst entschieden
- Seite erklärt sich selbst: ja, ein Chip unter den bestehenden Chips und ein Ring an Punkten, nichts über dem Inhalt (Content first); nichts überladen: der Chip erscheint nur bei Nachtfahrt und mindestens einem 24-h-Ort.
- Geldautomaten werden **nicht** gesucht: die Suche kennt sie heute nicht, und eine neue Overpass-Suche wäre ein eigener Schritt (Noahs Wahl nannte «Tankstellen/Geldautomaten»). Tankstellen mit «24/7» sind dabei. Wenn Noah die Automaten will, ist es eine eigene Frage.
- Nacht = 22 bis 6 Uhr, geprüft an der geplanten Ankunft (Stichproben alle 5 km, Start nach dem Verpflegungsplan).
- Fertig-Regel: Seite, Absprung und «Gut zu wissen» bestehen schon (`f.routepois`); leerer Zustand und nächster Schritt wie bisher.

## Entscheide (eigene Datei `docs/decisions/versorgung-nacht.md`)
- 31.12.2026: Chip «24 h offen» und Markierung «zu, wenn du ankommst» (Noah «5d»).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung. Folgeschritte aus Noahs Wahl: Sonntag/Feiertag (6d), Stern «Muss» (7d).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tour mit GPX-Strecke öffnen, im Verpflegungsplan für diese Tour den Start auf 21 Uhr stellen.
2. Planen › Strecke › Versorgung suchen: Chip «24 h offen» erscheint; Tipp zeigt nur Orte, die nie schliessen.
3. Orte, die zu sind, haben einen roten Ring auf Karte und Profil.
