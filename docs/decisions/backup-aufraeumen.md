# Auto-Backup behält nur die letzten 14 Tagesdateien

18.12.2026 · Noah «1 ja» (Antwort auf: «Soll ich einbauen, dass nur die letzten 14 Tage bleiben?»), Thread «Leere App am Handy dringend reparieren»

- Das Auto-Backup in einen Ordner schreibt nach jeder Änderung `pack-generator-latest.json` und eine Datei pro Tag. Eine Tagesdatei ist so gross wie das ganze Backup (am 18.12.2026 rund 149 MB), im Cloud-Ordner etwa 54 GB im Jahr.
- **Entscheid:** Tagesdateien mit dem Namen `pack-generator-JJJJ-MM-TT.json`, die 14 Tage oder mehr zurückliegen (UTC-Tag wie im Dateinamen), löscht die App von selbst, höchstens einmal am Tag und erst nach dem erfolgreichen Schreiben. `latest` und alles mit anderem Namen bleibt.
- Löschen von Dateien im Ordner des Nutzers geschah nur auf Noahs ausdrückliches Ja.
