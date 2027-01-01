# Notizen aufgeräumt

Noah, 01.01.2027 02:27 Zürich: **«1-5a»** auf die fünf Fragen des Impeccable-Tests der Seite Notizen (Thread «Notizen-Seite mit impeccable testen», Bericht `notes/impeccable-notizen-2027-01-01/bericht.md` im Projektordner).

- **1a Checkliste:** Enter in einer «- »-Zeile beginnt den nächsten Punkt, Enter auf einem leeren Punkt beendet die Liste; eine Hinweiszeile sagt «Jede Zeile, die mit «- » beginnt, wird ein Punkt.»; ein übrig gebliebener leerer Strich wird nie Text und nie Punkt (`continueList`, `checklistFrom` in `src/lib/notebook.js`). Verworfen: nur die Hinweiszeile (b), ein eigenes Punktefeld im Schreibfeld (c).
- **2a Speichern am Handy:** Die «Starten mit»-Vorlagen sind am Handy eine zugeklappte Zeile «Aus Vorlage starten»; «Gesichert unter …» und Fehlermeldungen stehen gleich unter den Knöpfen, nicht unter den Vorlagen, und verschwinden beim nächsten Tippen. Am Computer bleiben die Chips offen.
- **3a Suche am Handy:** In einer Spalte (unter 1000 px) steht das Suchfeld gleich unter dem Schreibfeld, über der Liste; ab 1000 px bleibt es die erste Karte der rechten Spalte.
- **4a Vorlagen an einem Ort:** «Vorlagen auswählen» verwaltet auch die Vorlagen ohne Felder (Umbenennen, Löschen mit Rückgängig); die zugeklappte Zeile «Vorlagen 3» ist weg. Alle Chips der Reihe sehen gleich aus (Symbol). «Tagebuch» ist keine Textvorlage mehr (die Seite «Tagebuch» bleibt; wer die Liste schon verändert hatte, behält sie).
- **5a Notizfenster:** Die sieben ruhigen Textlinks stehen als eine Reihe kleiner Chips (`LinkRow`); Kamera und Foto sind ein Knopf «Foto» (am Handy bietet die Dateiauswahl die Kamera an).
- **Reparatur ohne Frage (F5):** Der Filter «Verknüpft» heisst «Mit Tour oder Velo» (er zählt ein Velo oder eine Verbindung zu einer Tour, einem Teil …, nicht Notiz mit Notiz wie «Notizen im Zusammenhang»).

Nicht gewählt und nicht gebaut: Thema «Allgemein» ausblenden, Titel ohne «#»/«-.» (F7), Kleinigkeiten (F8).
