# Dichte am Computer: der Mausmodus

01.12.2026 · Auftrag: Noah «1-5a» vom 01.12.2026 (Thread «Platz in der ganzen App besser nutzen»), auf die Fragen zu seiner Beobachtung vom 30.11.2026 23:22 («überall zu viel Platz für wenig Inhalt»)

- **1a Kompakte Mausgrössen:** Am Computer (Maus, Fenster ab 900 px) sind Knöpfe 36 px hoch (Handy: 44), grosse Knöpfe 40 px (48), Zeilen einer Liste 40 px (56). Die Abstände `--sp-3` bis `--sp-6` sind eine Stufe enger. Verworfen: die Masse des Handys behalten und nur Seiten einzeln umbauen (die Messung zeigte 3,5-mal so viel Fläche, aber nur 1,35-mal so viele Wörter wie am Handy).
- **2a Handy bleibt vorerst unverändert:** Der Mausmodus gilt nur bei `pointer: fine` und Breite ab 900 px; Touch-Geräte behalten 44 px (Tippflächen, Test `guard.spec.js`). Die Einstellung «Kompakt» geht weiter als der Mausmodus und gewinnt.
- **3a Ganze Breite nutzen, Spalten nach Breite:** Neuer Baustein `src/lib/ui/Cols.svelte` (Spalten füllen sich nach verfügbarer Breite, auto-fill). Harte Seitenbreiten (`max-width` 480–1000 px) und feste Spaltenzahlen werden Seite für Seite durch ihn ersetzt. Erste Seite als Pilot: Favoriten.
- **4a Reihenfolge:** zuerst die Grundlage (Masse, Baustein, Wächter) als eigener PR, danach ein PR pro Seite: Heute, Favoriten/Woche/Touren, Auswerten, Velos und Material, Ich und der Rest.
- **5a Wächter:** Wird eine Seite lockerer oder umgeht ein neuer Wert die Masse, wird der PR rot (Stilprüfung `dichte` und `breite`, Test `tests/e2e/dichte-waechter.spec.js` mit Ratsche in `tests/dichte-basis.json`), dazu ein Nachtbericht.
- «Heute abhaken» am Computer bleibt, wie es ist (Noah 30.11.2026): die Dateien `TickGrid`, `HakenBlock`, `AbhakenOben`, `tag/Abhaken` und `ActsTile` bleiben bei den bisherigen Massen.
