# Auswerten: kürzer und ein Wort für jedes «üblich»

PR #(offen) · 14.12.2026 · Auftrag: Noah «1 ja 2 kopf kompakter 3 vorschlag? 4 steuerteilen einklappen» und «a» (Thread «Bereich Auswerten verbessern»)

## Was ist neu
- Die Antwort des Tages steht als Karte nur noch auf Stand. Übersicht und Form und Erholung zeigen die Bereit-Zeile «Heute Normal 70/100 · Auf Stand ›» (`src/lib/flow/form/BereitZeile.svelte`) mit der Zeile «Was heute im Plan steht» darunter. `FormCard.svelte` fällt weg.
- Stand beginnt ohne Satz unter dem Titel. Auf der Karte füllt «Für heute vormerken» die Reihe, «Ich sehe das anders» und «Warum sagt die App das?» teilen sich eine Linkreihe; ohne Daten ist die Karte ein Satz («Bereitschaft: …») und ein breiter Knopf «Daten verbinden» (Handy-Dichte 330 px wieder in der Basis).
- Wi gaht's?: Jeder Bereich startet als Zeile, die Einstellungen (Feste Runden, Worte der Fragen, Knöpfe im Gruss, Wo die Antworten landen) stehen am Handy hinter «Einstellungen der Fragen» (`ab:einstellungen`).
- Wochenblick: Sprung-Chips, Zeitraum und Ruhig · Mehr · Alles sind eine Zeile «Diese Woche · Ruhig» (`wo:steuer`, jeder Bildschirm); `WochenRueckblick` hat dafür `detail={false}`.
- «Übliche Spanne» und «Schnitt der letzten 4 Wochen»: die Namen stehen in `WORD` (`src/lib/auswerten/normal.js`); Stand zeigt als zweite Zahl den Mittelwert der 4 Wochen; die Texte von Stand, Verlauf, Fragen, «Was auffällt» und Wochenblick sagen nicht mehr «dein Übliches» oder «üblich» für einen 4-Wochen-Schnitt. Neuer Test `tests/ueblich-woerter.test.js`.

## Was fällt weg oder rutscht tiefer
- Die Bereitschafts-Karte mit Ring auf Übersicht und die grosse Zahl oben auf Form und Erholung → die Bereit-Zeile, die zu Stand führt.
- Der Satz «Was deine Uhr heute sagt, gemessen an deinem eigenen Üblichen.» unter dem Titel von Stand.
- Im Wochenblick und auf Wi gaht's? rutschen Zeitraum, Detailgrad und Einstellungen hinter je eine Zeile (ein Tipp).

## Selbst entschieden
- Tests, die Zeitraum, Sprungleiste oder Einstellungen der Fragen benutzen, tippen jetzt zuerst die Zeile, wie eine Person (woche-falten, woche-sprung, tages-check, varianten, abfragen); keine Aussage gelockert.
- Gemessen am Handy 390 mit erfundenen Daten: Wi gaht's? 4771 → 2436 px, Wochenblick 2651 → 2387 px (Inhalt ab 450 statt 757 px), Form 3797 → 3718 px, Übersicht 2131 → 2062 px.
- Siehe `docs/decisions/auswerten-kompakter.md`. Prüfung vor dem PR: Jede Seite erklärt sich (die Zeile sagt, was sie zeigt und wohin sie führt), nichts ist überladen, nichts ist schlechter (alles bleibt einen Tipp entfernt).

## Entscheide (eigene Datei `docs/decisions/auswerten-kompakter.md`)
- 14.12.2026: Bereit nur an einem Ort, Stand-Kopf kompakter, Wi gaht's? kürzer, Steuerzeilen einklappen, «üblich» in zwei Wörtern.

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Übersicht: eine Zeile «Heute … · Auf Stand ›», ein Tipp öffnet Stand mit der Karte.
2. Wochenblick: Die Seite beginnt mit «Diese Woche · Ruhig», ein Tipp öffnet Zeitraum und Detailgrad.
3. Stand › Dein Normal: «Übliche Spanne: … bis …» und «Schnitt der letzten 4 Wochen: …».
