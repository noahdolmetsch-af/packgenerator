# Packliste per Foto übersichtlich

29.12.2026 · Auftrag: Noah «alle Funde» (Thread «Packfoto-Werkzeug mit impeccable testen», Impeccable-Test der Seite `#/me/tools/packphoto`, Bericht `/mnt/project-files/notes/impeccable-packfoto-2026-12-29/bericht.md`)

- **F1 Ergebnis sichtbar:** Am Computer (ab 1100 px) stehen Foto und Erkanntes nebeneinander (Foto links, Liste und Knopf rechts); am Handy springt die Seite nach der Erkennung zum Foto, die Liste steht darunter, und eine unsichtbare Statuszeile sagt für Screenreader «4 Gegenstände auf deiner Liste erkannt» (Grund: Liste und Knopf lagen bei 1300 px unter dem Foto).
- **F2 weniger Text vor dem Knopf:** Die Einleitung der Karte und die Zeile unter dem Schalter sind weg (der Inhalt steht im Gut-zu-wissen-Text im «?»-Fenster); der Hinweis auf die 30 MB steht nur, bis die Erkennung einmal geladen wurde (Merker `pp.ready` im Gerät).
- **F3 Einstieg:** In der Kopfzeile der Packliste steht ein Chip «Per Foto abhaken», solange etwas offen ist; die Zeile im ⋯-Menü bleibt.
- **F4 Auswahllisten:** «Packliste von» zeigt kommende Touren zuerst (die nächste oben), frühere Touren als eigene Gruppe; die Auswahl bei «Was ist das?» zeigt nur noch offene Teile, die auf dem Foto nicht schon erkannt wurden. **Abweichung:** alphabetisch statt nach Tasche geordnet (die Taschennamen kennt die Seite nicht; ein Wunsch «nach Tasche» wäre eine eigene Frage).
- **F5 nächster Schritt:** Nach dem Abhaken steht «Noch x von y offen.» mit dem Link «Zur Packliste» (oder «Alles auf der Liste ist abgehakt.»).
- **R1 bis R3 (Reparaturen):** Häkchen im Modus «Neu erfassen» liegen mit Bild und Nummer in einem Label (Tippfläche mindestens `--tap`); bei einem Fehler gibt es «Nochmals»; ohne Tour ist «Foto machen» nicht der Hauptknopf und «Neue Tour» steht da.
