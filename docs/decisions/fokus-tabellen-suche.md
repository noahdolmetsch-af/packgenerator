# Fokusrahmen am Suchfeld der Tabellen-Seiten (B-06)

Der better-interface-Lauf vom 28.12.2026 fand Fund B-06 (HIGH): Das Suchfeld in «Alle Aktivitäten» und im Meditationsprotokoll zeigt bei Tastaturbedienung keinen sichtbaren Rahmen. Der Koordinator hat es als Reparatur ohne Frage freigegeben (Regel: Reparaturen sofort).

- Umsetzung: `.find:focus-within { outline: var(--focus-ring); outline-offset: 2px; }` in `src/lib/ui/TabellenLeiste.svelte`, gleiche Art wie bei B-02 (`MySports.svelte`) und `SearchSelect.svelte`.
- Ein eigener PR, Bilder vorher und nachher.
- Nicht Teil davon: die übrigen Stellen mit `outline: none` (B-02 nennt 33 in 32 Dateien, nur gerendert geprüfte werden gemeldet).
