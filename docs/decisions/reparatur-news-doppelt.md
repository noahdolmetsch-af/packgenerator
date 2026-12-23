# Reparatur: zwei News-Dateien in einem Merge bekamen dieselbe Versionsnummer

22.12.2026 · Noahs Regel «Reparatur von main geht vor» (22.12. 10:34 «a»)

- PR 2655 (Tourenvergleich) war auf PR 2654 (Wetter am Wunschtag) gestapelt und brachte beim Merge beide News-Dateien mit. `scripts/news.mjs` nummeriert nach dem Commit, der die Datei hinzufügt: ein Commit, zwei Dateien, eine Nummer. Das machte «Online» und die Versionsprüfungen auf main rot.
- Die Wunschtag-Datei ist in `klicktest-vergleich.js` eingefaltet (zweiter Punkt, dritter Testschritt); die alte Datei fällt weg. Tests bleiben unverändert.
- Lehre: Gestapelte PRs mit je einer News-Datei erst nacheinander mergen, nie zusammen in einem Merge.
