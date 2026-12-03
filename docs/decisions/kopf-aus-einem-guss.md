# Kopf jeder Seite aus einem Guss

01.12.2026 · Auftrag: Noah «1-5a» (Test «App aus einem Guss», Thread «App aus einem Guss umsetzen», Paket «Kopf», F1 bis F3 und F11)

- **Eine Pfadzeile, eine Regel** (F1): höchstens eine Zeile über dem Titel, höchstens drei Stufen mit der Seite selbst, kein Wort doppelt, am Computer ist die erste Stufe der Ort der Seitenleiste. Die Regel steht an einer Stelle (`pfadRegel` in `src/lib/nav/wege.js`, aufgerufen von `fitSteps`), gezeichnet wird sie von einem Baustein (`src/lib/nav/PfadZeile.svelte`); alle fünf alten Köpfe (PathHead, Crumbs, VeloHead, Crumb von Aktiv, PathLine) benutzen ihn.
- **Orte, Reiter und Chips haben keine Pfadzeile** (der Ort steht schon in der Leiste; das entfernt auch die Wiederholung «‹ Erholung» über «Erholung»).
- **«Zurück zu …» bleibt** (Noah 22.11.2026 «3a»): der Wächter misst deshalb nach dem Neuladen einer Adresse, so wie ein Link oder ein Lesezeichen sie zeigt.
- **Titel nennen die Seite** (F2): Kursblick und Assistent nennen die Ansicht (Reiter-Titel im Browser-Reiter «Ansicht · Ort»), Abenteuer «Nächstes Abenteuer», Routinen «Meine Tagesliste» («Was mir gut tut» gehört Ich), Auswerten-Reiter heissen Heute, Überblick, Verlauf, Woche.
- **Namen (4a):** «Logbuch» gehört nur dem Verbesserungs-Logbuch. Die Tourenseite heisst «Tourenbuch», die Meditationsseite «Sitzungen»; die Adressen bleiben (`docs/namen.md`).
- **Stern (5a):** jede Seite mit eigener Adresse hat den Favoriten-Stern, rechts in der Titelzeile (Heute und Favoriten selbst ausgenommen).
- **Selbst entschieden (C-Funde):** siehe `docs/releases/kopf-aus-einem-guss.md`.
