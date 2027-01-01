# Notizen übersichtlich

Noah, 01.01.2027 14:09 Zürich: **«Welche Ideen: alle drei. Welche UI-Punkte: alle»** (Thread «Notizen-Seite mit impeccable testen», Frage-Runde nach den Pull Requests 2827 und 2838). Dieses Paket sind die vier UI-Punkte; die drei Ideen kommen als eigene Pakete.

- **1 Themen am Handy nach oben:** Unter 1000 px steht eine Chip-Zeile der Filter (Themen und «Enthält») direkt unter dem Suchfeld, über der Liste, zum Seitwärtswischen, am Ende «Themen bearbeiten». Der Abschnitt «Themen» in der zweiten Spalte gilt nur noch ab 1000 px.
- **2 Titel sauber:** Der Name einer Notiz ohne eigenen Titel beginnt nicht mit Listenzeichen («- », «-. ») und trägt keine #Stichworte (eine Zeile aus nur einem Stichwort behält das Wort); ein neu gespeicherter Titel wird genauso bereinigt (`cleanTitle` in `src/lib/notebook.js`). Ein selbst geschriebener Titel bleibt, wie er ist. Im Fenster zeigt das leere Titelfeld den automatischen Namen als Platzhalter.
- **3 Vorschau:** Unter dem Namen steht die nächste Textzeile (bei Notizen ohne eigenen Titel die zweite), sonst der erste offene Punkt der Checkliste (`notePreview`); eine Zeile, am Rand abgeschnitten.
- **4 Notizfenster am Handy:** Statt zehn Werkzeugen in vier Reihen steht ein Knopf «Zur Notiz hinzufügen»; er öffnet Sprechen, Datei, Scannen, Foto, Link, Ort, Skizze und die Eingabeleiste. Was schon angefügt ist (Dateien, Fotos, Links, Eingaben), bleibt sichtbar. Am Computer bleibt alles offen.
