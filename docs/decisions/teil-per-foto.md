# Teil per Foto

17.12.2026 · Noah «1a 2b 3a 4a 5a danach b» (Thread «Material per Foto erfassen»), nach der Skizze und dem Abgleich mit der App (`/mnt/project-files/entwuerfe/material-foto-2026-12-17/`).

- **1a** Neuer Knopf «Mit Foto» neben «+ Teil» in Material (am Handy in der Daumen-Leiste, am Computer in der Werkzeugzeile). Das bestehende Fenster «+ Teil» bleibt; «Ohne Foto» im neuen Fenster führt dorthin.
- **2b** Erkennung auf dem Gerät: Strichcode (BarcodeDetector des Browsers) und Aufdruck (tesseract.js, wie bei Belegen; der Leser wird beim ersten Mal einmal geladen). Marke, Modell, Artikelnummer, Akkugrösse und Kategorie sind nur Vorschläge. **Der optionale KI-Helfer** («Foto senden», nur auf Tipp) ist für Teile noch nicht angeschlossen: er gehört in einen eigenen Schritt, weil das Foto dabei das Gerät verlässt.
- **3a** Das gespeicherte Foto ist klein (längste Seite 600 px, JPEG 0.78, etwa 40 KB), damit das Backup bei hunderten Teilen klein bleibt. Es gilt nur für neue Fotos in diesem Weg; bestehende Fotos bleiben unverändert (nichts wird umgerechnet oder gelöscht). Kein neues Datenfeld: `item.photo` gibt es schon.
- **Neues Feld** `item.artNo` («Artikelnummer» des Herstellers), nur wenn gefüllt, kein Index, kein Umbau der Datenbank. Der Strichcode liegt weiter in `item.barcode`.
- **5a danach b:** erst Foto-Erfassung, dann das Foto klein vor dem Namen in Material, Packliste und «Tasche für Tasche»; danach die Ansicht «Was war dabei» einer Tour mit Fotos (eigenes Paket).
- **4a (Schnappschuss von Name und Foto beim Abschluss einer Tour)** ist beschlossen, aber **noch nicht gebaut**: Es ändert die Datenform der Touren und braucht vorher Noahs geschriebenes Ja, ein frisches Backup und einen Test mit der Kopie eines Backups (Block 5, Daten-Ausnahme).
- Nichts wird nachgeschlagen oder ins Internet gesendet. Das Gewicht kommt nie aus dem Foto; ein aufgedrucktes Gewicht wird nur als Hinweis genannt (Wiegen bleibt von Hand).
