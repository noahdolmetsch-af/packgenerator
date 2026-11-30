# Packen lernt

PR siehe Titel · 30.11.2026 · Auftrag: Noah «1a 2a» und «jetzt statt Ende April», Antworten «1a 2a 3a 4a 5a»; Thread «Packen nach Taschen am Bike ausbauen»

## Was ist neu
- **Karte «Packen lernt»** oben in der Packliste (`src/lib/pack/PackenLernt.svelte`, Regel `src/lib/pack/lernt.js`): sie schaut auf die letzten Touren der gleichen Art (`src/lib/pack/kind.js`: gleiche Tourart, ähnlich lang) und schlägt vor, nie ändert sie von selbst.
- **Weglassen:** was auf 3 gleichartigen Touren hintereinander nicht gebraucht wurde (Regel «Ballast», `packhints.js`), ab 20 g, das schwerste zuerst, mit Grund («Nicht gebraucht auf: …») und Gewicht. Knöpfe «Weglassen» und «Behalten». Danach steht «… weggelassen. 205 g leichter.» mit «Rückgängig» (8 Sekunden).
- **Dazu nehmen:** was auf 2 der letzten 3 gleichartigen Touren gefehlt hat und als Teil im Material steht; «Dazu nehmen» legt es auf die Liste (mit «Rückgängig»), «Nein» blendet es aus (wie bei «Meist vergessen»).
- Höchstens 3 Vorschläge, das Weglassen zuerst.

## Was fällt weg oder rutscht tiefer
- Die zugeklappte Zeile «Ballast» unter Planen › Packen leichter machen › Daraus lernen fällt weg; die Karte oben in der Packliste ersetzt sie. «Daraus lernen» heisst jetzt «Frühere Touren, Packzeit».
- Auf der Karte stehen nur Teile ab 20 g und nur Touren gleicher Art: weniger, dafür passendere Vorschläge als die alte Zeile.

## Selbst entschieden
- Die Karte steht in der Packliste der Tour-Seite (Reiter «Packen»), nicht in der Ansicht für den Packtag (`#/pack?day`): dort steht oben schon «Meist vergessen».
- «Dazu nehmen» erscheint nur für Teile, die im Material einen Namen haben, der zum vergessenen Namen passt; alles andere zeigt weiter die Karte «Meist vergessen».
- Ein Teil ohne Gewicht bleibt als Vorschlag stehen (es kann schwer sein), mit «nicht gewogen».
- Das Fertig-Regel-Päckli: Seite = bestehende Funktion «Ballast» (`f.ballast`, Handbuch angepasst); Absprung = die Karte steht in der Liste selbst; «Gut zu wissen» = der Text zu `f.ballast` gilt weiter; leerer Zustand = keine Karte, wenn nichts vorzuschlagen ist (Content first); nächster Schritt = die Karte ist der Schritt; Stand = Zeile «Packliste» in `docs/app-stand.md`.
- Wächter: `tests/packlernt.test.js` (Regel), `tests/e2e/packlernt.spec.js` (Karte, Weglassen/Behalten/Dazu/Nein mit Rückgängig, andere Tourart: keine Karte).

## Entscheide (eigene Datei `docs/decisions/packen-lernt.md`)
- 30.11.2026: Packen lernt, 1a 2a 3a 4a 5a (Noah)

## Stand im Plan (roadmap.md / vorhaben.md)
- Vision 2027, Schwerpunkt 3: «Liste lernt aus dem Rückblick» ist gebaut; «ungenutztes Gewicht pro Tour» und «Taschen am Velo als Bild» folgen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Packen: eine Tour öffnen, deren letzte drei gleichartigen Touren dasselbe Teil nicht gebraucht haben; oben in der Packliste steht «Packen lernt».
2. «Weglassen» tippen: das Teil verlässt die Liste, «Rückgängig» holt es zurück.
3. «Dazu nehmen» tippen (falls ein Teil gefehlt hat): es steht auf der Liste.
