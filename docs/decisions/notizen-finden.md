# Notizen schneller wiederfinden

Noah, 01.01.2027 14:09 Zürich: **«Welche Ideen: alle drei»** (Thread «Notizen-Seite mit impeccable testen»). Dieses Paket ist Idee C.

- **Filter wirken zusammen:** Ein Thema (eines), was eine Notiz enthält (Checkliste, Link, Foto, Datei, Ort, «Mit Tour oder Velo»; mehrere, alle zugleich, `holds` in `noteList`) und ein Zeit-Chip («Diese Woche» ab Montag, «Dieser Monat» ab dem 1.; nach dem Tag der letzten Änderung, `SINCE`). Vorher ersetzte jedes Chip das vorige.
- **Zahl = was übrig bleibt:** Die Zahl auf einem Chip ist die Zahl der Notizen, wenn dieses Chip zur jetzigen Wahl dazukäme (`contextCounts`); ein Chip ohne Treffer verschwindet, ausser es ist gewählt.
- **Gemerkte Suchen:** Dasselbe Teil wie bei den Tourenvorschlägen (`src/lib/vorschlaege/Suchen.svelte`, Einstellung `notesuchen`, im Backup): Name, Umbenennen, «Ersetzen durch die jetzige Wahl», Löschen mit Rückgängig über das eine ⋯ (`ITEM_PLACES` hat die Zeile schon). Gemerkt wird Thema, Enthält, Zeit und Suchtext. Die Zeile erscheint erst, wenn ein Filter oder eine Suche gesetzt ist oder schon eine Suche gemerkt wurde (Content first).
- **Selbst entschieden:** Das Teil bekommt einen Hinweistext pro Seite (`hint`); das Wort «Gespeicherte Suchen» bleibt wie in `docs/namen.md`.
