# App schöner: Paket 4

03.12.2026 · Auftrag: Noah «1a 2b 3a» (Sammel-Paket; Entscheide der Teile stehen unten, je mit eigenem Datum)

## Ein Anpassen

01.12.2026 · Auftrag: Noah «1-9» (Thread «Zu Kompliziertes in der App vereinfachen», Punkt 4, Variante a)

- Eine Seite hat eine Stelle zum Anpassen: «Diese Seite anpassen» am Seitenende. «Kachel hinzufügen» und «Kacheln anpassen» liegen darin; die losen Knöpfe unter den Kacheln fallen weg (verworfen: alle «Ausblenden»-Knöpfe auf einmal vereinheitlichen; Grund: zu gross für einen PR, gehört zu Guss und Heute).

## Träume, Wunschliste, Ideen: Stufe 1

01.12.2026 · Auftrag: Noah «1-9»; Karte «Stufe 1 jetzt (ohne Daten)» zum Steckbrief «Vereinfachen 5»

- Fünf Datenorte haben verschiedene Formen (Abenteuer-Träume, Kompass-Boxen, Reisewünsche, Material-Wunschliste, Merken-Liste). Stufe 1: drei Wörter und eine Übersicht, die nur liest und zu jeder Zeile den Ursprung nennt. Stufe 2 (Daten zusammenführen) nur mit eigenem Ja und Backup-Test an einer Kopie (verworfen für jetzt: alles in einem Daten-PR; Grund: Risiko ohne Nutzen vor dem Sehen von Stufe 1).

## Kursblick als Liste

01.12.2026 · Auftrag: Noah «C», dann «A mit Veränderung gegenüber Vortag und mit Diagramm aus C», «1a» bündeln (Thread «Kursblick»)

- **Liste statt Reiter:** die erste Seite ist eine Liste von allem, was man verfolgt (Variante A), mit dem Kursverlauf aus Variante C auf der Titel-Seite. Verworfen: B (Fragen), D (Mein Plan).
- **Veränderung seit:** Vortag ist der Standard; dazu Referenztag, 3 Monate, 12 Monate, Einkauf. Der Vortag zählt vom vorletzten Schlusskurs, nicht vom Kalendertag davor.
- **Zwei PRs statt drei** («1a», was dieselbe Seite betrifft, wird gebündelt): Liste mit Titel-Seite, dann «Meine Anlagen» mit dem Entfernen der alten Reiter.
- **Teil A (Wunschliste, Entdecken, Kosten)** ruht und kommt als eigener Schritt danach.
- **Kein Steckbrief und keine Bild-Karte mehr** (Noah 01.12.2026 19:43): dieser PR geht ohne.

## Fester Kopf in Fenstern

01.12.2026 · Auftrag: Noah «a» (Fund 8 des Probelaufs «Bessere Bedienung», `/mnt/project-files/better-interface-probe-2026-12-01/bericht.md`), Thread «App aus einem Guss umsetzen»

- Die Fenster «Neu» und «Hilfe zu dieser Seite» scrollten als Ganzes: unten waren Titel und ✕ weg. Jetzt sitzt der Kopf mit `.vd-head` fest, nur die Mitte scrollt (Regel «Nie abgeschnitten», Block 7 in `docs/regeln.md`).
- Die Regel `.vd-head` / `.vd-foot` gilt für jedes Fenster `dialog.sheet`, nicht nur für `.vdlg`; neue Fenster bekommen sie ohne Umweg.
- Der Wächter (`tests/e2e/fenster-nie-abgeschnitten.spec.js`) prüft jetzt bei jedem geöffneten, scrollenden Fenster, dass Titel und ✕ nach dem Scrollen bis ganz unten noch zu sehen sind, auch bei 320×568 am Handy; neu dabei: das Hilfefenster.
- Offen: viele ältere Fenster (rund 80 Dateien) haben noch einen eigenen, nicht festen Kopf; sie folgen nur mit Noahs Ja, jedes mit eigenem Bild.

## Hilfe und Inhalt zuerst

01.12.2026 · Auftrag: Noah «1-5a» (Test «App aus einem Guss», Thread «App aus einem Guss umsetzen», Paket «Hilfe und Inhalt zuerst», F4 bis F6)

- **Eine Hilfe, ein Ort** (F4): die geschlossene Zeile «Was du hier tun kannst» öffnet das «?»-Fenster. Die Einstiegskarte «So geht's» steht nie mehr auf der Seite (Noah «2a»); ihre Schritte, der Tipp des Tages, die Tour und das «Wusstest du» stehen im Fenster. «Einführung ausblenden» und «Einführungen wieder zeigen» entfallen mit der Karte.
- **Seiten ohne Zeile** (F4, Noah «1a» heisst: keine Zeile, wo nichts zu sagen ist): die 36 Seiten, die Funktionen haben, aber keine Zeile hatten, bekommen sie, mit «Gut zu wissen»-Text je Funktion (`src/lib/wissen/hilfe-seiten.js`); Seiten ohne eigene Funktionen bleiben ohne.
- **Inhalt zuerst** (F5, Noah «3a»): unter dem Titel steht höchstens ein kurzer Satz (160 Zeichen); der Rest steht im «?»-Fenster als «Gut zu wissen» (`src/lib/lead.js`, `src/lib/ui/Lead.svelte`). Die Lernkarten (Erholung, Sporttasche, Plan anpassen, Challenges, Training, Velos, Alltag) waren dieselbe Einstiegskarte: sie sind mit ihr aus dem Weg (Noah «4a»).
- **Seitenende** (F6): jede Seite hat einen Weg weiter; sieben Seiten bekamen einen Eintrag in `weiter.js`.
- **Wächter** `tests/e2e/hilfe-waechter.spec.js`: öffnet jede Adresse der App-Karte am Handy und am Computer; eine Hilfezeile, keine Einstiegskarte, kein Absatz über 160 Zeichen im ersten Bildschirm, ein Weg weiter. Listen für das, was noch offen ist, mit Grund; sie dürfen nur kürzer werden.
- **Selbst entschieden:** siehe `docs/releases/hilfe-und-inhalt-zuerst.md`.

## Dieselbe Sache sieht überall gleich aus

01.12.2026 · Auftrag: Noah «1-5a» (Test «App aus einem Guss», Thread «App aus einem Guss umsetzen», Paket «Bausteine», F7 bis F10)

- **Velo-Wahl** (F7, Noah «a»): eine Chip-Reihe (`BikeChips`) direkt unter der Zeile unter dem Titel, in der Farbe des Ortes; mit `hrefOf` als Link-Reihe (Adresse und Zurück-Taste bleiben).
- **Wortregel «anlegen»** (F9, Noah «a»): jeder Knopf «Neue/r/s Sache»; «Hinzufügen» nur im Eingabefeld einer Liste; «erfassen» für Messwerte. Zeile 98 in `docs/namen.md`.
- **Kartentitel** (F10, Noah «a»): zwei Stufen, Karte 18/600 (`--fs-card`) und Abschnitt 21/700 (`--fs-section`); keine dritte Stufe «Unterkarte».
- **Leere Listen** (F8, Noah «a»): der Baustein `Empty` überall, mit Knopf, wo es eine Handlung gibt, sonst Satz plus Link.
- **Stern** (F11, Noah «a»): auf der Packliste der Tour, nicht auf Unterwegs (Livebildschirm).
- **Wächter** `tests/e2e/bausteine-waechter.spec.js`; die Listen dürfen nur kürzer werden.
- **Selbst entschieden:** siehe `docs/releases/bausteine-gleich.md`.
