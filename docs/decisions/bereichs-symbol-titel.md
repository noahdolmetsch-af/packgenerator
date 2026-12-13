# Bereichs-Symbol vor dem Titel

13.12.2026 · Noah «1-5a» (Antwort auf die fünf Fragen im Thread «App stylisher machen mit Symbolen»; Skizzen in `/mnt/project-files/stylisher-2026-12-13/`)

- **Beschlossen (1a, 2a, 3a, 4a, 5a):** Symbole in den Titeln der Orte, Symbole in «Alle Auswertungen», Velo-Karte mit Bild je Art und Zustand von Kette, Reifen und Bremsen, Tour-Karte mit Art-Symbol, Bereit-Ring und Wetter, Woche mit Symbolen statt «1 Eintrag», der Heute-Streifen «Das brauchst du heute», und die Symbole als Kachel in der Farbe des Ortes (5a).
- **Ein PR pro Ort:** Rest (Titel-Symbole, dieser PR), Auswerten (Symbole in den Verzeichnissen), Touren und Velos (zwei Karten), Woche, Heute.
- **Regel:** Das Symbol eines Ortes kommt aus einer Quelle (`PlaceIcon.svelte`, Farbe `--pc-<ort>` in `app.css`); die Kachel (`AreaTile.svelte`) steht nur vor dem grossen Titel einer Seite, die ein Ort aufmacht, nie vor Unterseiten (die haben die Pfadzeile). Symbole nur in den Grössen 14, 16, 20, 24 mit Strich 2 (`tests/icons.test.js`).
