# Auswerten: eine Liste der Seiten am Computer

PR folgt · 06.12.2026 · Auftrag: Noah «ja» auf die Frage «Chips und Reiter in Auswerten auf eine Ebene?» (06.12.2026 18:20)

### Was ist neu
- Am Computer stehen in Auswerten die Seiten des gewählten Reiters verschachtelt unter dem Reiter in der Seitenleiste (`ONE_LEVEL` in `src/lib/nav.js`, `src/lib/nav/SideBar.svelte`). Die Chipreihe über dem Titel entfällt dort (`src/lib/nav/PlaceTabs.svelte`). Alle Adressen bleiben.
- Hat die erste Seite denselben Namen wie der Reiter (Woche unter «Woche»), steht sie nur einmal da; heisst sie anders (Meilensteine unter «Erreicht»), steht sie als erster Eintrag darunter.
- Am Handy bleiben Reiterzeile und Chips wie bisher.

### Was fällt weg oder rutscht tiefer
- Die Chipreihe über dem Titel am Computer; ihre Seiten stehen jetzt in der Seitenleiste. Am 1440×800-Fenster steht «Wetter» in der Seitenleiste tiefer (Erreicht hat sechs Seiten) und ist mit «Weitere Orte» zu erreichen.

### Selbst entschieden
- Nur Auswerten (Noahs Frage nannte nur Auswerten); andere Orte stehen als Frage an Noah.
- Der kleine Info-Punkt am Ende der Chipreihe (`tabHelp`) entfällt am Computer mit der Reihe; die Hilfe bleibt im «?» der Seite.
- Tests: die Locatoren für die Chips zählen am Computer die verschachtelten Seiten (`.side li:has(> [data-side-subs])`, `a[data-sub]`), am Handy die Chips; kein Test wurde gelockert.

### Entscheide (eigene Datei `docs/decisions/auswerten-eine-ebene-computer.md`)
- 06.12.2026: Noah «ja» (Chips und Reiter in Auswerten auf eine Ebene).

### Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

### Prüfschritte (nach dem Merge)
1. Am Computer Auswerten › Woche: unter «Woche» in der Seitenleiste Woche, Fahrten, Antworten ausgewertet, Erkenntnisse; keine Chipreihe über dem Titel.
2. «Erreicht» antippen: Meilensteine, Challenges, Gipfelbuch, Neuland, Jahr, Heatmap stehen darunter; jede Seite öffnet und bleibt markiert.
3. Am Handy: Reiterzeile und Chips wie vorher.
