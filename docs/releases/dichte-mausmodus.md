# Platz am Computer besser nutzen: Grundlage

PR #<Nummer> · 01.12.2026 · Auftrag: Noah «1-5a» (Thread «Platz in der ganzen App besser nutzen»)

## Was ist neu
- Am Computer mit Maus (Fenster ab 900 px) sind Knöpfe und Listenzeilen kleiner: Knöpfe 36 px statt 44, Zeilen 40 px statt 56, die Abstände eine Stufe enger. Auf dem Handy und bei Touch bleibt alles wie bisher. Die Masse stehen als Werte `--tap`, `--tap-m`, `--row`, `--row-m`, `--tap-sq` in `src/app.css`; rund 780 Dateien nehmen sie statt fester Zahlen.
- Neuer Baustein `src/lib/ui/Cols.svelte`: Spalten nach Breite. Favoriten (`#/quick`) ist die erste Seite damit: die Gruppen stehen bei breitem Fenster nebeneinander statt untereinander in einer schmalen Spalte.
- Neue Wächter: Die Stilprüfung meldet ein festes `min-height` ab 40 px (`dichte`) und ein hartes `max-width` von 480 bis 1000 px (`breite`), mit einer Altliste, die nur schrumpfen darf (`tests/guard-baseline.json`). Der Test `tests/e2e/dichte-waechter.spec.js` misst am Laptop (1440×800) je Seite Wörter, Knopfhöhe und Zeilenhöhe und wird rot, wenn eine Seite lockerer wird (Ratsche `tests/dichte-basis.json`).
- Messung mit erfundenen Daten über 199 Adressen am Laptop: im Median 125 → 133 Wörter auf dem ersten Bildschirm (+6 %), Seitenhöhe −3,4 %, Knopfhöhe 44 → 36 px. Favoriten (Pilot für Spalten nach Breite): 87 → 110 Wörter (+26 %). Der grosse Gewinn kommt erst mit den Seiten-PRs (Heute, Woche, Touren, …). Das Handy ist Pixel für Pixel gleich geblieben (Bilder Heute, Woche, Touren, Auswerten, Favoriten).

## Was fällt weg oder rutscht tiefer
- nichts (am Computer sind Knöpfe und Zeilen kleiner; Handy unverändert; «Heute abhaken» am Computer unverändert)

## Selbst entschieden
- Beim Einspielen von main kam ein dritter Block `max-width: 520px` in `SessionView.svelte` (Meditation ohne Ende) dazu: der Hinweis «Vergessen zu beenden» nutzt jetzt `var(--w-text)`, damit die neue Breiten-Regel nicht rot wird.
- Favoriten ist der Pilot für den Baustein «Cols» (kleine Seite, gut messbar); die übrigen Seiten folgen in den Seiten-PRs.
- Fünf Dateien von «Heute abhaken» (`TickGrid`, `HakenBlock`, `AbhakenOben`, `tag/Abhaken`, `ActsTile`) bleiben bei den alten Massen, weil Noah sie am Computer so lassen will.
- Zusätzlich zu den Massen sind die Abstände `--sp-3` bis `--sp-6` im Mausmodus enger (+2 % Wörter); die Einstellung «Kompakt» gewinnt weiter.
- Die Ratsche hält auch Höhe von Knopf und Zeile je Seite fest (nicht nur Wörter): bestehende Ausreisser (Heute 48 px, Ich 100 px Zeile) dürfen bleiben, aber nicht wachsen; jeder Seiten-PR senkt sie.
- Die Seite Ich (`#/me`) ist durch einen anderen PR seit gestern lockerer geworden (159 statt 198 Wörter, Zeilen 179 px; gemessen auf dem reinen `main`, nicht durch diesen PR); ihr Stand steht neu in der Ratsche und sinkt im Seiten-PR «Ich und Rest».
- Der neue Test läuft im Kern jedes PR (17 Sekunden) und bei jedem geteilten Teil.

## Entscheide (eigene Datei `docs/decisions/dichte-mausmodus.md`)
- 01.12.2026: Mausmodus mit kompakten Massen, Handy unverändert, Spalten nach Breite, Grundlage vor den Seiten, Wächter in der Stilprüfung und im Laptop-Test (Noah «1-5a»)

## Stand im Plan (roadmap.md / vorhaben.md)
- Platz nutzen: Grundlage hier; danach Heute, Favoriten/Woche/Touren, Auswerten, Velos und Material, Ich und Rest, je ein PR.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Computer: Knöpfe und Listen wirken etwas kleiner und enger, nichts ist abgeschnitten (Heute, Woche, Touren, Auswerten).
2. Favoriten: bei breitem Fenster stehen die Gruppen nebeneinander.
3. Am Handy sieht alles aus wie vorher (Tippflächen 44 px).
