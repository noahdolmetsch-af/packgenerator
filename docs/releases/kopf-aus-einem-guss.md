# Jede Seite beginnt gleich (Paket «Kopf»)

PR folgt · 01.12.2026 · Auftrag: Noah «1-5a» (Test «App aus einem Guss», Thread «App aus einem Guss umsetzen»), Paket 1 von 4: F1 Pfad, F2 Titel, F3 Höhe, F11 Stern, dazu die Namen (4a)

## Was ist neu
- **Eine Pfadzeile, eine Regel** (F1): über dem Titel steht höchstens eine Zeile «‹ Ort › Seite», höchstens drei Stufen mit der Seite selbst, kein Wort doppelt, am Computer ist die erste Stufe der Ort der Seitenleiste. Die Regel steht an einer Stelle (`pfadRegel`, `src/lib/nav/wege.js`), gezeichnet wird sie von einem Baustein (`src/lib/nav/PfadZeile.svelte`) statt von fünf verschiedenen Köpfen.
- **Orte, Reiter und Chips haben keine Pfadzeile** mehr (die Leisten oben sagen schon, wo du bist). Das nimmt zum Beispiel «‹ Erholung» über «Erholung» weg.
- **Titel nennen die Seite** (F2): zwei verschiedene Seiten tragen nie denselben grossen Titel. Kursblick (Start «Kursblick», dann «Gold», «Märkte» …) und der Assistent («Frag die App», «Hilf mir planen», «Frag Gemini») nennen die Ansicht; die Auswerten-Reiter heissen «Heute», «Überblick», «Verlauf», «Wochenrückblick»; «Abenteuer» heisst «Nächstes Abenteuer», wenn es das ist; die Routinen-Seite «Meine Tagesliste»; die Seite unter Ich › Verlauf «Alle Werte»; die Kalenderwoche unter Woche › Training «Kalenderwoche». Wo der grosse Titel nur eine Ansicht ist, nennt der Browser-Reiter «Ansicht · Ort».
- **Höhe am Handy** (F3): der Titel beginnt höchstens 200 px unter dem oberen Rand; der Assistent aus «Frag deine Daten» hat «‹ Zurück zu Frag deine Daten» jetzt in der einen Pfadzeile statt in einer zweiten Zeile.
- **Stern auf jeder Seite** (F11, Noah «5a»): jede Seite mit eigener Adresse hat den Favoriten-Stern rechts in der Titelzeile (Heute und Favoriten selbst ausgenommen). Wo vorher kein Platz frei war, sitzt er jetzt am rechten Ende der Titelzeile, ohne einen Buchstaben zu decken.
- **Namen** (Noah «4a», `docs/namen.md`): «Logbuch» gehört nur dem Verbesserungs-Logbuch. Die Tourenseite (`#/debrief/logbook`) heisst «Tourenbuch», die Meditationsseite «Sitzungen». Alle Adressen bleiben.
- **Wächter** `tests/e2e/kopf-waechter.spec.js`: öffnet jede Adresse der App-Karte am Handy und am Computer und prüft Pfad, Titel, Höhe und Stern; ein neues Problem macht den Test rot.

## Was fällt weg oder rutscht tiefer
- Pfadzeilen über Orten, Reitern und Chips (der Ort steht schon in der Leiste).
- Pfade mit mehr als drei Stufen oder doppelten Wörtern werden auf Ort › vorletzte Stufe › Seite gekürzt (nichts geht verloren, die Stufen dazwischen bleiben über die Leisten erreichbar).
- Der alte Titel «Logbuch» auf der Tourenseite und der Meditationsseite (neu: «Tourenbuch», «Sitzungen»).

## Selbst entschieden
- Der Wächter öffnet jede Adresse und lädt sie neu, so wie ein Link oder ein Lesezeichen sie zeigt: «Zurück zu …» (wo du herkamst, Noah «3a» 22.11.2026) bleibt, wird aber nicht gezählt.
- **Offen in der Wächter-Liste** (`HOEHE_OFFEN`, darf nur kürzer werden): «Dein Tourenjahr» (`#/jahr`, Vollbild-Bildgeschichte, dort steht der Titel mitten im Bild) und Unterwegs (`#/ride`: Zustandszeile und die Knöpfe «Tour beenden» und «Notfall» stehen bewusst über dem Tournamen; gehört zum Paket «Bausteine» mit der Tour-Seite).
- «Kalenderwoche» für die Seite unter Woche › Training, weil Ort und Seite beide «Woche» hiessen und ein Pfad «Woche › Heute abhaken › Woche» entstand; «Wochenrückblick» für den Auswerten-Reiter «Woche» (das Wort gibt es schon in der App). Der Reiter heisst weiter «Woche».
- Auf den Reiterseiten von Auswerten ändert dieser PR nur den Titel; der Inhalt gehört dem Auswerten-Thread.
- Die C-Funde F8 bis F10 und F12 sind noch nicht in diesem Paket; sie kommen mit den Paketen «Bausteine» und «Computer-Breite».
- Tests angepasst, weil Titel, Namen und Zurück-Link jetzt anders heissen oder sitzen: `woche.spec.js` («Kalenderwoche»), `abfragen.spec.js` («Alle Werte»), `fragen.spec.js` (Zurück-Link in der Pfadzeile), `aktiv-design.spec.js` (Titel «Heute», «Sitzungen»), `hobby-meditation.spec.js` und `v0530.spec.js` («Sitzungen», «Tourenbuch»), `sn-b.spec.js` («Tourenbuch»), `orte-auswerten.spec.js` (der Ort leuchtet in der Leiste statt einer eigenen Pfadzeile). Im `wege-waechter.spec.js` zählt eine Zeile, die mit «‹ Zurück zu …» beginnt, nicht mehr als «beginnt mit einem anderen Namen als der Ort»; ohne diesen Link prüft er den Ort weiter genau. Nichts übersprungen.

## Entscheide (eigene Datei `docs/decisions/kopf-aus-einem-guss.md`)
- 01.12.2026: Eine Pfadzeile mit einer Regel; Orte, Reiter und Chips ohne Pfad; «Logbuch» nur für das Verbesserungs-Logbuch; Stern auf jeder Seite (Noah «1-5a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- «App aus einem Guss»: Paket 1 «Kopf» fertig gebaut; Pakete 2 «Hilfe und Inhalt zuerst», 3 «Bausteine», 4 «Computer-Breite» folgen als eigene PRs.

## Prüfschritte (nach dem Merge, am Handy)
1. Touren › Rückblick › Vergangene Touren: eine Zeile «‹ Touren › Vergangene Touren», darunter der Titel, rechts davon der Stern.
2. Assistent öffnen, dann «Hilf mir planen»: Titel und Browser-Reiter sagen, in welcher Ansicht du bist.
3. Auswerten › Fragen › «Frag die App»: eine Zeile mit «Zurück zu Frag deine Daten».
4. Touren › Rückblick › «Tourenbuch» und Aktiv › Meditation › «Sitzungen»: die neuen Namen; die alten Links gehen weiter.
