# Heute ohne Doppeltes

29.12.2026 · Auftrag: Noah «alle befunde» (Thread «Startseite Heute mit impeccable testen»), nach dem Impeccable-Test von Heute mit seinem Backup vom 29.12. 18:43.

- **Befund.** Noahs Wand (Version 23) enthielt alte Kacheln, die jede eine andere wiederholten; die Seite war am Handy mit «Mehr» 17 000 Pixel lang, Ruhepuls, HFV und Schlaf standen an sechs Stellen, vier Kacheln hiessen «Heute abhaken». Die Tour stand zweimal, weil `Home.svelte` nur ohne Höhenprofil verschmolz (`!prof`); die Velopflege stand in der Tageskarte, in «Jetzt dran» und im Tipp-Block.
- **Alle Funde gebaut.** Eine einmalige Wand-Umstellung (`wallRecord` Version 26, `withoutRepeats`, `REPEATS` in `src/lib/home/tiles.js`): sie entfernt eine Kachel nur, solange die Kachel auf der Wand steht, die dasselbe zeigt; wer eine Kachel später zurückholt, behält sie.
- **Behalten.** `acts` («Schon lange nicht», Sterne) hat eigenen Inhalt und bleibt unter neuem Namen. Meditation an drei Stellen bleibt (Noah 04.12.2026).
- **Nicht hier.** Die Challenge-Karte und «Etwas im Rückstand» baut PR 2748; die Namen in der Seitenleiste («Training» zweimal, zwei Favoriten-Orte) sind Navigation und warten auf Noahs a/b-Wahl.
