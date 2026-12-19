# Packvorlagen einfach auffindbar: Reiter «Vorlagen» (Schritt 4)

18.12.2026 · Noah «1a» (Thread «Packvorlagen einfach auffindbar machen»).

- **Name:** Der Reiter «Mitnehmen» (Taste `sets`) heisst «Vorlagen»; Chips in dieser Reihenfolge: Vorlagen (Landeseite), Bausteine, Taschen (`BIKE_PAGES` und `PLACE_TABS.bikes` in `src/lib/nav.js`). Die Seite der Bausteine heisst «Bausteine» (Regel: die Seite heisst wie ihr Chip, `docs/namen.md`). «Mitnehmen» ist alter Name der Vorlagen-Seite (`ALTE_NAMEN`).
- **Taschen:** Chip ohne eigene Leuchte (`match: () => false`), Ziel `#/bikes?tab=rig`. «Mein Setup» bleibt unter «Meine Velos» (Tests `setup-rig`, `taschen-setups`). Verworfen: «Mein Setup» in den Reiter «Vorlagen» verschieben (würde ältere Entscheide und Tests ändern).
- **Später, nur mit Noahs Ja + Backup-Kopie:** Taschen-Setup und Vorlage zu einer Wahl (Daten).
