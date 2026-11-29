# Verpasst? Ich verteile neu

PR #NNNN · 29.11.2026 · Auftrag: Noah «1a 2a 3a 4a 5a» auf den Entwurf zu «Verpasst? Verschieben verbessern» (Thread «Wochenplan-Vorschläge verlässlich machen»)

## Was ist neu
- Die Karte «Verpasst? Verschieben» auf Training › Woche heisst jetzt «Verpasst? Ich verteile neu» (`src/lib/training/plans/Missed.svelte`). Jede verpasste Einheit dieser Woche bekommt einen Vorschlag mit Tag und Zeit («Morgen 09:00», «Di 18:00 (nächste Woche)») und einem Satz, warum. Darüber steht, wie viele Stunden liegen geblieben sind und wie viele von deinem Wochenziel noch fehlen.
- Der Vorschlag kommt aus dem neuen Planer `planMissed` in `src/lib/training/verpasst.js`: keine freien Tage von TrainingPeaks, keine zweite harte Einheit am selben Tag, höchstens 3 Einheiten am Tag, keine Überschneidung mit Zeiten (Vorschläge des Wochenplans, Teamtermine), Regen für Draussen-Einheiten, die Stunden der Woche. Passt diese Woche nicht mehr, nimmt er die nächste.
- «Alle {n} sinnvoll verteilen» setzt alle Vorschläge auf einmal, mit Rückgängig.
- Eine harte oder lange Einheit, die nur in die nächste Woche passen würde, kann gekürzt in diese Woche («Kürzer: 0:55 statt 1:05»).
- «Zählt das?»: deckt eine Aktivität (Garmin, Strava) ab dem verpassten Tag die Einheit schon ab, fragt die Karte; «Ja, zählt» hakt die Einheit am Tag der Aktivität ab.
- «Anderer Tag» zeigt die Tage bis Sonntag und die nächste Woche. «Loslassen» fragt nach dem Grund (krank, keine Zeit, keine Lust, anderes gemacht, ohne Grund); der Grund steht in Training › Analysen › «Plan erfüllt?» als stille Zeile «In den letzten sechs Wochen losgelassen: …» (neue Einstellung `training.letgo`).

## Was fällt weg oder rutscht tiefer
- Die Knöpfe «Heute» und «So» pro Einheit sind nicht mehr die ganze Auswahl: der erste Knopf ist der Vorschlag, die anderen Tage stehen hinter «Anderer Tag».
- Die Karte zeigt bis zu vier Einheiten statt drei.

## Selbst entschieden
- Der Planer ersetzt keinen Wochenplan: er ändert nur die Einheiten, die du verpasst hast. Die Vorschläge des Wochenplans (gestrichelt) und die Teamtermine zählen als Last, werden aber nie verschoben.
- Einheiten mit der Frage «Zählt das?» nimmt «Alle verteilen» nicht mit und sie belegen noch keinen Platz: du entscheidest zuerst.
- Die Obergrenze einer Woche ist das Ziel plus 5 %. Ohne Stundenziel gibt es keine Obergrenze und keine kürzere Fassung.
- Der Regen kommt aus der Vorhersage des Heimatorts (wie «Woche vorschlagen»); ohne Heimatort oder offline zählt er nicht.
- Fertig-Regel: Seite, Absprung, «Gut zu wissen» und Leerzustand sind die der Karte «Verpasst?» auf Training › Woche (kein neues Feature, keine neue Seite); darum kein neuer Eintrag in `features.js`/`moment.js`.
- Die Bildschirmtexte im Entwurf («Ja, zählt», «Kürzer: …») sind im Wortlaut leicht gekürzt übernommen.

## Entscheide (eigene Datei `docs/decisions/verpasst-verteilen.md`)
- 29.11.2026: Vorschlag pro Einheit, nächste Woche erlaubt, Knopf für alle, kürzere Fassung nur für harte und lange, «Zählt das?» und Grund beim Loslassen (Noah «1a 2a 3a 4a 5a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- «Wochenplan-Vorschläge verlässlich machen»: «Verpasst? Verschieben» ist zu «Verpasst? Ich verteile neu» geworden. Nichts weiter offen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Training › Woche: eine Einheit am früheren Tag dieser Woche, nicht abgehakt. Die Karte zeigt Tag und Zeit mit Grund; ein Tipp auf den Knopf verschiebt sie, «Rückgängig» holt sie zurück.
2. «Loslassen» tippen, «Krank» wählen. Training › Analysen › «Plan erfüllt?» zeigt unten «In den letzten sechs Wochen losgelassen: Krank 1.»
