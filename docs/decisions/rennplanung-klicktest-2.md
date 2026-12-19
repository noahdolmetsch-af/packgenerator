# Rennplanung nach dem Klicktest: zweiter Schritt

Noah «1-5a» 18.12.2026 und «weiter» 19.12.2026 08:13, Thread «Rennplanung online als Nutzer durchklicken». Der erste Schritt ist online (`docs/decisions/rennplanung-klicktest.md`); hier die Funde 7, 8 und 9.

## Entscheide
1. **Fund 7 Muster-Kasten:** Über dem Inhalt steht nur noch eine Zeile (erfunden, Stift, «Rundgang starten»). «Muster zurücksetzen» und «Muster löschen» stehen am Seitenende in einem leisen Kasten (`SampleBar.svelte`, Parameter `at`). Content first: der Kasten drückte den Inhalt am Handy um eine Bildschirmhöhe nach unten.
2. **Fund 8 Computer:** Die Gruppen des Reiters «Bereit?» stehen am Computer in Spalten (`src/lib/ui/Cols.svelte`, mindestens 420 px je Spalte), am Handy bleibt es eine Spalte.
3. **Fund 9 leere Rennen-Seite:** Der Kasten «Noch kein Rennen» nennt den Rennen-Check in einem Satz und hat den Knopf «Tour zum Rennen machen» (nur wenn es Touren gibt); er springt zum Kasten weiter unten und setzt den Fokus auf die Auswahl.

## Selbst entschieden
- «Rundgang starten» bleibt oben, weil es der Einstieg ins Muster ist; die zwei Knöpfe, die etwas verändern, wandern nach unten.
- Kein neuer Block über dem Inhalt: der Kasten oben wird kleiner, nicht grösser.
