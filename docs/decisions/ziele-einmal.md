# Ziele im Blick geht auf: ein Ziel, ein Urteil

07.12.2026 · Auftrag: Fund B5 des Gesamtklicktests mit Noahs Daten (Bericht privat, Koordinator); Funktionsstopp 17.12.2026

## Entscheide (vom Thread selbst, «Ändern» stoppt)
- **Eine Sportart, ein Urteil.** Hat eine Sportart ein eigenes Wochenziel (Aktiv › Meine Wochenziele), steht sie auf «Ziele im Blick» nur als dieses Wochenziel da. Das Ziel der Sportart selbst («1× in 7 Tagen», «Etwas dahinter», solange in 7 Tagen nichts war) und das Wochenziel («Etwas dahinter» erst nach seinem Tempo) sagten am Montag das Gegenteil über dieselbe Sportart. Das Wochenziel hat die Person für die Woche gesetzt, es spricht. Das Ziel der Sportart bleibt auf ihrer Seite.
- **Die Zahl im Satz geht auf.** «22 von 32» zählte auch die zugeklappten Ziele der Sportarten; die geschlossene Zeile sagte «8 im Soll · 11 brauchen noch etwas» und liess das nicht erkennen. Jetzt: «8 weitere im Soll». Die Ziele, die etwas brauchen, stehen darüber und werden nicht noch einmal gezählt.
- **Laden.** Die Antwort von Heute wird 10 Minuten gemerkt; die Seite zeigt sie sofort und frischt auf. Gemessen mit Noahs Daten: 0,6 s am Rechner, 6 s bei sechsfach gebremstem Prozessor (Handy); der Kern sind die Wochenzahlen (`week`) und das Lesen der Einstellungen und Haken (`read1`).
- **Eine Rechenstelle:** `itemsOf` in `src/lib/ziele/quellen.js` für Seite und Karte auf Heute; der Zahlen-Wächter (`zahlen-waechter-seiten.spec.js`) prüft Satz, Streifen, Zeilen, Heute und «keine Sportart doppelt».
