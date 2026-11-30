# Auf Kurs?

PR (Nummer folgt) · 29.11.2026 · Auftrag: Noah «1-5a», «2b», «4b» (Thread «Ziele mit «Auf Kurs?» zeigen»)

## Was ist neu
- Eine ruhige Zeile unter den Zahlen eines Ziels: «Auf Kurs» (grün) oder «Etwas dahinter» (bernstein), nie rot, nie «verpasst», mit dem, was fehlt (`src/lib/ui/KursZeile.svelte`, Regeln `src/lib/kurs.js`).
- **Draussen** (Karte auf Heute und Aktiv): auf Kurs, solange der Tag heute noch zu schaffen ist; dazu «wenn es so weitergeht, sind es am 31. Dezember etwa N von M Tagen» (ab 3 entschiedenen Tagen). Verpasste Tage bleiben eine Zahl.
- **Wochenstunden** (Aktiv › Training › Woche, Karte des Stundenziels; auch wenn nur der Wochenplan die Stunden vorgibt): Dir fehlen noch X Std. bis Sonntag, im Plan stehen noch Y Std. «Etwas dahinter», wenn mehr als 5 % des Ziels (mindestens 10 Min.) auch im Plan fehlen.
- **Gemeinden** (Ziel-Karte auf Neuland): nur die Prognose aus dem Tempo der letzten 12 Monate, ohne Datum und ohne Urteil (`last12` in `goalOf`).
- **Aufholplan** (Noah «unbedingt», «4b»; Knopf «Aufholplan ansehen» unter «Etwas dahinter» im Stundenziel): öffnet eine Karte mit dem, was die Woche zurückbrächte: verpasste Einheiten dieser Woche, die auf einen Tag passen, der noch frei ist (die Regeln von «Verpasst? Ich verteile neu»), und für den Rest wenige neue lockere Einheiten (Zone 2, 20 bis 75 Min., höchstens drei, die Sportart, die du am meisten machst) mit Tag und Zeit. Ein Tipp schreibt alles in einem Zug in den Wochenplan, «Rückgängig» nimmt alles zurück; vorher wird nichts geschrieben. Passt nicht mehr hinein, sagt die Karte es ruhig («Das ist in Ordnung») und schreibt nichts darüber hinaus (`src/lib/training/aufhol.js`, Karte `plans/Catchup.svelte`).
- **Ziel erreicht** (Noah «5a»): eine ruhige grüne Karte (`src/lib/ui/ZielErreicht.svelte`) am Ort des Ziels, wo es ein Ende gibt: Stundenziel der Woche erreicht (ersetzt dort die Zeile, «Nächstes Ziel setzen»), eine Challenge ist durch (alle Tage gezählt: «Ziel erreicht», sonst «Die Challenge ist durch», ohne Urteil über Tage; «Nächstes Ziel wählen»), alle Gemeinden besucht; und auf «Geschafft» nach dem Haken, der das Wochenziel erreicht hat (nur einmal, `weekReached` in `src/lib/kurs.js`). Der Knopf «Neue starten» der beendeten Challenge ist darin als «Nächstes Ziel wählen» aufgegangen.

## Was fällt weg oder rutscht tiefer
- nichts. Die Zeilen sind neu und stehen in den bestehenden Karten, kein neuer Block über dem Inhalt.

## Selbst entschieden
- Wörter: «Auf Kurs», «Etwas dahinter», «Geschafft»; Farben Grün und Bernstein (Tokens `--ok`, `--warn`), nie Rot.
- «Geplant a von b Std.» in «Meine Woche» bleibt, wie es ist; die neue Zeile zählt nur, was ab heute noch passieren kann (die Vorschläge vergangener Tage zählen nicht mehr).
- Die Zeile auf Heute für Gemeinden bleibt unverändert (ruhig, Noah «1a»: nur in den Karten).
- Aufholplan und «Ziel erreicht» sind mit den Zeilen in diesem einen PR (Regel vom 29.11.2026: ein Thema, ein PR). Der Aufholplan nutzt die Platzsuche von «Verpasst? Ich verteile neu» (`planMissed`), damit es nur einen Satz Regeln für «was passt wohin» gibt.
- Neue lockere Einheiten: Zone 2, 20 bis 75 Minuten, höchstens drei; nie in die nächste Woche (das Wochenziel gilt für diese).
- Die Verbindung zu «Abenteuer erkannt» (Fahrten) ist noch offen: die Funktion ist noch nicht im Code.
- Keine neue Funktion in `features.js`: es sind Zeilen in bestehenden Karten.

## Entscheide (eigene Datei `docs/decisions/auf-kurs.md`)
- 29.11.2026: Fragen «1-5a» mit «2b» und «4b», Verweis.

## Stand im Plan (roadmap.md / vorhaben.md)
- «Auf Kurs?»: Zeilen, Aufholplan und «Ziel erreicht» gebaut (ein PR).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Aktiv: die Karte «Draussen» zeigt unter den Tagen die Zeile «Auf Kurs» mit den fehlenden Minuten.
2. Aktiv › Training › Woche: die Ziel-Karte sagt, wie viele Stunden bis Sonntag fehlen.
3. Neuland: in «Ziel: alle Gemeinden» steht die Prognose aus deinem Tempo.
4. Aktiv › Training › Woche, wenn die Woche etwas dahinter ist: «Aufholplan ansehen» zeigt die Karte; «… in den Wochenplan eintragen» schreibt, «Rückgängig» nimmt zurück.
5. Stundenziel der Woche erreichen: die Ziel-Karte sagt «Ziel erreicht»; auf «Geschafft» steht dieselbe Karte nach dem Haken, der es erreicht hat.
