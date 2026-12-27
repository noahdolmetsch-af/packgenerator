# Meditationsprotokoll als Tabelle

23.12.2026 · Auftrag: Noah «protokoll (also allen abgeschlossenen meditationen als liste mit datum, dauer, etc» und «1c 2b 3a» (Thread «Länger meditiert automatisch erfassen»)

- **Wo (1c):** Bei Meditation › Sitzungen gibt es neben «Übersicht» und «Liste» den Reiter «Protokoll». Er zeigt dieselbe Tabelle wie «Alle Aktivitäten» (gleicher Baustein `src/lib/ui/DatenTabelle.svelte`, gleiche Werkzeugzeile `TabellenLeiste.svelte`, gleiches Spaltenfenster `AlleSpalten.svelte`, gleiche Datei für Excel), nur mit Meditations-Spalten. «Alle Aktivitäten» nutzt jetzt denselben Baustein, damit nichts doppelt gebaut ist.
- **Spalten (2b):** Alle sind von Anfang an an: Datum, Übung, Dauer, Geplant, «Nach dem Gong» (+m:ss), Aufgestanden (Uhrzeit), Tiefe, Stimmung vorher und nachher, Puls vorher, tiefster Puls, Pulsabfall, Ort, was geholfen hat, Vorlage, Notiz. «Spalten» schaltet aus, was man nicht will (gespeichert unter `meditation.protokoll.spalten`). Am Handy steht pro Sitzung eine Zeile mit den Zahlen der gewählten Spalten; ein Tipp öffnet die Sitzung.
- **Datei (3a):** «Als Datei» schreibt die gewählten Zeilen und Spalten als Semikolon-Datei für Excel (Minuten, Sekunden, 1 bis 5, Puls als Zahlen); sie bleibt auf dem Gerät.
- **Keine neue Zahl:** Länge, Zeit nach dem Gong, tiefster Puls und Pulsabfall kommen von den Stellen, die sie schon rechnen (`logRows`, `extraSecOf`, `tiefOf`, `dropOf`); die Summenzeile zählt nur die gewählten Zeilen und sagt es.
