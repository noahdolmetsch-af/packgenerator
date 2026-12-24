# Touren-Seiten: «Hängt zusammen mit» zieht ins «?»-Fenster

Auftrag: Impeccable-Test «Touren» (Thread «Touren mit impeccable prüfen», 24.12.2026), Punkt 1, Noah «1-5a» (24.12.2026 14:27).

## Was ist neu
- Auf Touren-Seiten mit Pfadzeile stand rechts über dem Titel die Zeile «Hängt zusammen mit: …» und schob den Titel am Handy nach unten. Die Zeile ist weg; dieselben Seiten stehen jetzt als Chips unter «Hängt zusammen mit» im «?»-Fenster (`src/lib/nav/Verbindung.svelte`, gezeichnet in `HelpButton.svelte`). Ein Tipp auf einen Chip öffnet die Seite und schliesst das Fenster.
- «Weiter zu» am Seitenende war auf diesen Seiten ersetzt worden; es kommt zurück (`WeiterZu.svelte`), weil jede Seite mit einem nächsten Schritt enden muss (Sackgassen-Wächter, Noah «5a» 13.12.2026).
- Tests: `tests/e2e/touren-hilfe-verbindung.spec.js` (neu), `weiter-zu.spec.js` und `vorschlaege-ski.spec.js` lesen die Chips jetzt im Fenster.

- Reparatur der Pfadzeile (Fehler aus meinem PR 2691, den der Test `taschen-setups.spec.js` gefunden hat): Mit einem langen mittleren Schritt (Velo mit langem Namen) und einem langen eigenen Wort war die Zeile am Handy 15 px zu breit. Jetzt darf «erster Schritt» höchstens 40 % und das eigene Wort höchstens 45 % der Zeile nehmen; der lange mittlere Schritt kürzt zuerst.

## Was fällt weg oder rutscht tiefer
- Die Zeile «Hängt zusammen mit» über dem Titel fällt weg; sie rutscht ins «?»-Fenster.

## Selbst entschieden
- «Weiter zu» steht am Seitenende wieder auf Touren-Seiten (Sackgassen-Wächter verlangt einen nächsten Schritt); dieselbe Liste steht zusätzlich im «?»-Fenster. Kleine Doppelung, dafür keine Sackgasse.
- Selbst-erklärend-Prüfung: nichts überladen, der Titel steigt am Handy, der Inhalt beginnt früher; die Auffindbarkeit bleibt über «?» und das Seitenende.
- `docs/app-stand.md`: Zeile «Namen der Seiten und der Reiter» angepasst.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- Noah «1-5a» 24.12.2026 zum Impeccable-Test «Touren»: alle fünf Vorschläge a. Dieser PR ist Punkt 1; Punkte 4, 5, 2 und 3 folgen als eigene PRs.

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Weg zum Ziel am Handy: kein «Hängt zusammen mit» über dem Titel.
2. «?» antippen: «Hängt zusammen mit» mit Chips; Tipp öffnet die Seite.
3. Seitenende: «Weiter zu» steht da.
