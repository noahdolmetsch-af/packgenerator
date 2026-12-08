# Ziele im Blick geht auf

PR (Nummer folgt) · 07.12.2026 · Auftrag: Fund B5 des Gesamtklicktests mit Noahs Daten (über den Koordinator), Thread «Ziele mit «Auf Kurs?» zeigen»

## Was ist neu
- Auf «Ziele im Blick» steht eine Sportart mit Wochenziel nur noch einmal da, als dieses Wochenziel (vorher zweimal, mit gegensätzlichem Urteil, zum Beispiel «Rennen indoor» «Etwas dahinter» gegen «Rennen indoor · Wochenziel» «Auf Kurs»).
- Das Wochenziel für Velo-km heisst jetzt «Velo-km · Wochenziel»; «Velo-km» ohne Zusatz steht nur noch bei «Dieses Jahr» (vorher gab es zweimal «Velo-km»).
- Die zugeklappte Zeile sagt «8 weitere im Soll», damit die Zahl im Satz («18 von 26») aufgeht: sichtbare Zeilen plus die Zeile = Zahl nach «von».
- Die Seite zeigt die Ziele sofort, wenn Heute sie eben gelesen hat, und frischt danach auf («Ich lese deine Ziele …» steht dann nicht mehr).
- Der Zahlen-Wächter kennt die Seite jetzt: Satz, Streifen, Zeilen und die Karte auf Heute müssen gleich zählen, keine Sportart darf doppelt stehen.

## Was fällt weg oder rutscht tiefer
- Die Zeile «Yoga … Noch 1× in 7 Tagen» der Sportart fällt auf dieser Seite weg, wenn ein Wochenziel für Yoga existiert (auf der Seite der Sportart bleibt sie). Die Zeile «11 brauchen noch etwas» in der geschlossenen Zeile fällt weg (diese Ziele stehen darüber).

## Selbst entschieden
- Das Wochenziel gewinnt gegen das Ziel der Sportart (siehe `docs/decisions/ziele-einmal.md`); die umgekehrte Wahl würde das Wochenziel verstecken, das die Person selbst gesetzt hat.
- Selbsterklärend: die Seite sagt mit der Zeile «n weitere im Soll» selbst, was zugeklappt ist; nichts überladen, kein neuer Block.
- «8 s Laden» aus dem Test: am Rechner mit Noahs Daten 0,6 s (Heute zuerst gelesen: sofort), bei sechsfach gebremstem Prozessor 6 s; kein Fehler in einer einzelnen Zeile, sondern die Summe aus Lesen und Wochenzahlen. Die gemerkte Antwort nimmt das Warten beim Weg von Heute her.
- Die Challenge «Auf Kurs» (offene Frage 06.12.) bleibt unberührt.

## Entscheide (eigene Datei `docs/decisions/ziele-einmal.md`)
- 07.12.2026: Wochenziel gewinnt, «n weitere im Soll», Antwort 10 Minuten gemerkt.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Woche › Training › Ziele: keine Sportart steht doppelt da; Satz «n von m», darunter Zeilen und die Zeile «k weitere im Soll» ergeben m.
2. Heute: «Alle Ziele» antippen, die Seite zeigt die Ziele sofort.
