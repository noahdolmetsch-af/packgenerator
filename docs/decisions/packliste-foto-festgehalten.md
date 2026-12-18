# Packliste «wie gepackt» behält die Fotos (Schnappschuss, Teil per Foto Paket 2)

18.12.2026 · Noah «ja» (08:20 UTC, über den Koordinator) zu 4a vom 17.12.2026 («1a 2b 3a 4a 5a danach b», Thread «Material per Foto erfassen»). Daten-Ausnahme (Block 5): Test mit der Kopie des Backups vom 16.12.2026 gemacht, Backup selbst unberührt.

- **Was gespeichert wird:** Die Liste «Packliste, wie gepackt» liegt seit SN2x (U5) beim Speichern des Rückblicks fest auf dem Rückblick (`debrief.packed`, mit Name, Gewicht, Menge). Neu: jedes Teil dieser Liste, das ein Foto hat, trägt dazu `photo`, ein kleines JPEG (längste Seite 192 px, Qualität 0.7, meist 6 bis 12 KB; nie grösser als das Foto selbst). Teile ohne Foto bekommen kein Feld.
- **Keine Umstellung:** Es gibt kein neues Feld an der Tour, kein neues Datenbankfeld, keinen Umbau der Datenbank und keine Umrechnung alter Daten. Nur ein Rückblick, der ab jetzt gespeichert wird, trägt Fotos. Ältere Rückblicke bleiben genau wie sie sind; ihre Liste zeigt das Foto des Teils von heute (nicht festgehalten).
- **Grösse:** Eine Tour mit 50 Teilen, alle mit Foto, kostet höchstens rund 600 KB im Backup, meist weniger. Im Test mit der Backup-Kopie (damals noch mit 128 px): 8 Fotos, 52 KB; mit 192 px rund doppelt so viel. Der Abgleich (Sync) nimmt Datensätze bis 3,9 MB, das bleibt weit darunter.
- **Fehler gefunden und behoben:** `Debrief.finish` baute die Packliste aus einer Teileliste, die beim sofortigen Speichern noch nicht geladen sein konnte (leere Liste). Jetzt wird die Liste dort frisch aus der Datenbank gelesen.
- **Nicht Teil davon:** die eigene Ansicht «Was war dabei» (Teil → auf welchen Touren) und der optionale KI-Helfer («Foto senden»); beide folgen auf Noahs Wort.
