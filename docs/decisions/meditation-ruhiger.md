# Meditation-Seite ruhiger: alle Funde des Impeccable-Tests gebaut

29.12.2026 · Auftrag: Noah «alle befunde bauen» (29.12.2026 17:52, Thread «Meditation-Seite mit impeccable testen»), Bericht `notes/impeccable-meditation-2026-12-29/bericht.md`.

- **Reihenfolge am Handy** (F1): Timer, Rückblick, Challenge, nächster Stern, «Klang und Audio», Yoga, Mehr. Der Rückblick steht nicht mehr hinter drei Zusatzkarten. Am Computer bleiben zwei Spalten (links Timer, Yoga, Mehr; rechts Rückblick, Challenge, Stern, Klang und Audio).
- **Eine Karte «Klang und Audio»** (F1): Playlist, BewusstseinsSchule und eigene Audios sind Teile einer Karte (`src/lib/med/KlangKarte.svelte`), keine drei Karten mehr.
- **«Auf dieser Seite» weg** (F2): die Zeile ist bei Meditation leer (`jumps: []` in `src/lib/hints.js`); die Seite beginnt mit dem Timer (Inhalt zuerst).
- **Ein gefüllter Knopf** (F3): nur «Starten» im Timer ist gefüllt; «Mit Playlist starten» und «Mit Audio starten» sind umrandet.
- **Playlist schlanker** (F4): Hinweis zugeklappt, Umbenennen und Entfernen im Menü «⋯» (Regel «Jedes Ding hat ein ⋯», mit Rückgängig).
- **«Ohne Ende»** (F5) zeigt 0:00 und «Läuft, bis du beendest» statt 01:00:00.
- **Challenge** (F6): «Challenge starten» steht unter dem Rückblick, nicht zwischen Dauern und Uhr.
- **Uhr-Vorschau** (F7) am Handy halb so gross.
- **«Klänge · Ändern»** (F8) öffnet das Formular bei «Klänge dazwischen» (`?focus=modes`).
- **«+ Audio»** (F9) bleibt in einer Zeile.
- **Kleinigkeiten:** Dauern in einer Reihe mit «eigene ›» neben «Dauer»; «Nächster Stern» gleich breit; Yoga als ruhige Zeile; BewusstseinsSchule kurzer Hinweis und «Ausblenden» mit voller Tippfläche; «+ n weitere Sitzungen in den letzten 7 Tagen».
- **Nichts fällt weg an Daten oder Funktionen.** Alles bleibt erreichbar; es wandert nur tiefer oder ins Menü.
