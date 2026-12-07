# Klarere Namen und eine Zeile, die sagt, wozu eine Seite gehört

PR folgt · 07.12.2026 · Auftrag: Noah «1-5a», «1a 2a 3a 4a», «alles in 1 PR» (Thread «Menü klarer machen, Handy und Computer gleich»)

## Was ist neu
- Woche › Übersicht › Diese Woche statt dreimal «Woche»; Auswerten › Wochenblick; Velos und Material › Meine Velos.
- Jede Seite heisst wie der Reiter, der zu ihr führt (zwölf Seiten, Liste in `docs/decisions/menue-namen-weg.md`).
- Die alten Namen findet die Suche weiter (`src/lib/nav/altenamen.js`, Test `tests/alte-namen.test.js`).
- Auf Touren-Seiten steht rechts vom Weg «Hängt zusammen mit: …»; die Zeile «Weiter zu» am Seitenende fällt dort weg.
- Auf einer Unterseite mit Pfadzeile entfällt die Chipzeile (eine Zeile sagt, wo man ist, nicht zwei).
- **Tour in der Seitenleiste, «Schritt n von 5»** (vorher eigener Zweig des Auswerten-Threads, PR 2186, Auftrag Noah «1-5a» 06.12.2026): am Computer zeigt die Seitenleiste in einer Tour «‹ Alle Touren», den Namen der Tour und ihre fünf Schritte, der aktuelle ist markiert; die Leiste unten sagt «Schritt 1 von 5» (Auswertung als fünfter Schritt, `stepCount` in `src/lib/tabs.js`; `src/lib/trip/tourside.svelte.js`, `TripBand.svelte`, `SideBar.svelte`). Am Handy ändert sich nichts. Die Seite «Tour-Pfad» zählt weiter vier Phasen.
- **«Stand» statt «Heute» in Auswerten** (vorher eigener Zweig, Auftrag Noah «1-5a» 06.12.2026, Punkt 3): Reiter, Chip und Titel der ersten Seite heissen «Stand» (Textschlüssel `Status|tab`); der Ort «Heute» bleibt. Zeile dazu in `docs/namen.md`.

## Was fällt weg oder rutscht tiefer
- Die Zeile «Weiter zu» auf den Touren-Seiten mit Pfadzeile (Weg zum Ziel, Tour-Pfad, Verpflegung, Vergleich, Live): ihre Links stehen jetzt oben in der Pfadzeile.
- Die Chipzeile auf Unterseiten (40 Seiten): der Weg zurück führt über die Pfadzeile (Ort › Reiter).
- In einer Tour zeigt die Seitenleiste die neun Seiten von Touren nicht mehr; «‹ Alle Touren» führt dorthin zurück.
- Die alten Namen als Titel (Bausteine, Meilensteine, Frag deine Daten …): die Suche findet sie weiter.

## Selbst entschieden
- **Prüfregel (Block 1):** (1) erklärt sich die Seite selbst: ja, Titel = Reiter, die Zeile nennt ihre Verbindung in Worten; (2) nichts überladen: eine Zeile ersetzt eine andere, nichts kommt dazu, zwei Chipzeilen werden eine; (3) nichts schlechter: Tipp-Tabelle (`tests/tipps-basis.json`) unverändert oder kürzer, alte Namen bleiben Suchwörter.
- «Eingang» unter dem Reiter «Notizen» bleibt vorerst (zwei Seiten hiessen sonst «Notizen»); die Frage geht mit den Bildern an Noah.
- Das Wort «Wochenblick» gilt für Reiter, Seite und Links; die Heute-Karte «Dein Wochenrückblick» bleibt, wie sie ist.

## Entscheide (eigene Datei `docs/decisions/menue-namen-weg.md`)
- 07.12.2026: Namen, Seite = Reiter, alte Namen als Suchwörter, «Hängt zusammen mit», Chips nur auf Reiter-Seiten.

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient Klarheit und Auffindbarkeit (Block 1). Menü-Umbau: Menü-Blatt (eigener PR) und dieses Paket.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Woche öffnen: die Reiter heissen «Übersicht», «Training», «Notizen», «Alltag»; unter «Übersicht» «Diese Woche», «Mein Tag», «Termine».
2. In der Suche «Bausteine» und «Meilensteine» tippen: «Mitnehmen» und «Erreicht» erscheinen.
3. Am Handy Touren › Weg zum Ziel öffnen (`#/trips/weg`): über dem Titel «Hängt zusammen mit:», am Seitenende kein «Weiter zu».
4. Am Computer eine geplante Tour öffnen: Seitenleiste mit «Alle Touren», Tourname und Schritten; unten «Schritt 1 von 5»; «Alle Touren» antippen zeigt wieder die Seiten von Touren.
5. Auswerten öffnen: Reiter, erster Chip und Titel heissen «Stand»; der Ort unten heisst weiter «Heute».
6. Am Handy eine Unterseite öffnen (z. B. `#/me/frei/abend`): Pfadzeile ja, Chipzeile nein.
