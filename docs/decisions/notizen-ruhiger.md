# Notizen ruhiger

Noah, 01.01.2027 09:07 und 09:07 Zürich: **«Allgemein a, Kleinigkeiten a»** und **«Alle bauen»** (Thread «Notizen-Seite mit impeccable testen», Funde F7 und F8 des Impeccable-Tests der Seite Notizen).

- **Thema «Allgemein» (F7, a):** Unter einer Notiz (Liste, Fenster, Meldung nach dem Speichern, Hinweiszeile im Schreibfeld) steht das Thema nur noch, wenn es etwas sagt. «Allgemein» heisst nichts und steht nicht mehr da (`topicLabel` in `src/lib/notebook.js`); der Filter-Chip «Allgemein» und die Wahl im Fenster der Notiz bleiben. Verworfen: das Raten verbessern (b), so lassen (c). Nicht gewählt und nicht gebaut: «#velo» im Titel.
- **Kleinigkeiten (F8, a):** (1) Am Laptop bleibt «Öffnen» in der Tabelle neben einer offenen Notiz sichtbar (`.op` klebt rechts in `ListTable.svelte`; die rechte Spalte geht dort absichtlich unter die Liste). (2) Strg+Enter (am Mac Cmd+Enter) speichert im Schreibfeld. (3) «Auf einen Blick» nennt «diesen Monat» nur, wenn es eine Zahl über null gibt. (4) «Mehrere ändern» zeigt bei null Treffern kein «Alle auswählen». (5) «Eingang» unter «Mehr» steht nur, wenn dort Notizen warten; der Chip oben bleibt der Weg dorthin.
