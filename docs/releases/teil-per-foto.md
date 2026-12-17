# Teil per Foto (Paket 1)

Auftrag: Noah 17.12.2026 20:56 («materialverwaltung optimieren … jedes teil einmalig fotografieren») und «1a 2b 3a 4a 5a danach b» 21:01. Thread «Material per Foto erfassen».

## Was ist neu
- In Material neben «+ Teil» der Knopf «Mit Foto»: ein Foto machen oder wählen, die App liest Strichcode und Aufdruck auf dem Gerät und schlägt Marke, Modell, Artikelnummer, Akkugrösse und Kategorie vor (die Kategorie auch aus deinen anderen Teilen derselben Marke). Pflicht ist nur der Name. «Speichern, nächstes Teil» startet gleich das nächste Foto.
- Ein Hinweis «Das hast du vielleicht schon: …» erscheint, wenn Strichcode oder Marke und Modell zu einem Teil passen, das du schon hast.
- Das Foto steht klein vor dem Namen in der Materialliste, in der Packliste und beim Packen Tasche für Tasche. Hat ein Teil in der Liste ein Foto, halten die Teile ohne Foto den Platz frei, damit die Namen in einer Spalte stehen. Ohne ein einziges Foto bleibt alles wie vorher.
- Neues Feld «Artikelnummer» bei jedem Teil (auch in der Suche).

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Prüfregel (Block 1): Die Seite erklärt sich selbst (ein Knopf mit Kamera und Satz im Fenster); nichts über dem Inhalt; die Zeilen werden nur breiter, wenn es Fotos gibt, ihre Höhe bleibt gleich.
- Der optionale KI-Helfer («Foto senden») ist noch nicht für Teile angeschlossen, weil dabei das Foto das Gerät verlässt; das wäre ein eigener Schritt auf Noahs Wort.
- Neue Fotos nur klein (600 px); bestehende Teilfotos bleiben, wie sie sind.
- Das Lesen des Aufdrucks braucht beim allerersten Mal Internet (der Leser wird einmal geladen, wie bei Belegen); ohne Internet steht ein klarer Satz, und man tippt selbst.
- Kein Eintrag in `features.js`: es ist ein Knopf in der bestehenden Seite Material (Absprung = der Knopf selbst), keine neue Seite.

## Entscheide (eigene Datei `docs/decisions/teil-per-foto.md`)
- 17.12.2026: Noah «1a 2b 3a 4a 5a danach b».

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert. Offen (Folgepakete): Ansicht «Was war dabei» einer Tour mit Fotos; Schnappschuss von Name und Foto beim Abschluss der Tour (Daten, braucht Noahs Ja und Backup-Test); Warteschlange «Angaben fehlen»; Felder je Kategorie zuerst.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Material › «Mit Foto» (Handy: unten neben «+ Teil»): Foto machen, Name tippen, «Speichern». Das Teil steht in seiner Kategorie, das Foto klein vor dem Namen.
2. Packliste einer Tour mit diesem Teil: das Foto steht vor dem Namen; Teile ohne Foto stehen in derselben Spalte.
3. Dasselbe Teil nochmals mit Foto: Hinweis «Das hast du vielleicht schon» (wenn Strichcode oder Marke und Modell gleich sind).
