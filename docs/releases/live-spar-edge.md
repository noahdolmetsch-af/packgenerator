# Live-Karte: Spar-Anzeige, Pulszone, Strecke an den Edge

PR folgt · 12.12.2026 · Auftrag: Noah «1b 2a 3a 4b 5a» (Thread «Live-Navigation: was sie heute kann»), nach dem Funktionsstopp mit «5» freigegeben

## Was ist neu
- **Pulszone als Punkt:** Die Pulskachel oben in der Live-Karte hat einen kleinen Punkt in der Farbe der Zone (die Farben der Pulszonen der App). Die Zone kommt aus dem Maximalpuls unter «Deine Zonen» der Datenseiten; ohne Maximalpuls oder ohne frischen Wert steht kein Punkt.
- **Spar-Anzeige:** Neue Option in den Optionen der Live-Karte (aus, bis du sie einschaltest). Nach 2 Minuten ohne Berührung wird der Bildschirm schwarz und zeigt nur die nächste Abzweigung mit Pfeil und Abstand (ohne Abzweigung «noch n km»), den Puls mit seiner Zone und das Tempo. Eine Berührung oder eine Warnung (neben der Strecke, Gewitter, Pause) bringt die Karte zurück. Der Bildschirm bleibt an, die Aufnahme und die Stimme laufen weiter.
- **Strecke an den Edge schicken:** In der Karte «Bereit für unterwegs?» steht unter «Lieber mit OsmAnd fahren?» eine Zeile mit dem Knopf «An den Edge schicken». Sie gibt einen FIT-Kurs für den Edge 850 und 1040 mit der Strecke, den Läden, Essensorten, Wasser und Tankstellen und jeder Abzweigung als Kurspunkt. Auf dem Handy öffnet sich die Teilen-Liste (Garmin Connect), sonst wird die Datei gespeichert.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Selbsterklärend, nichts überladen, nichts schlechter: die Pulskachel bekommt nur einen kleinen Punkt (und ein Zonen-Wort für Vorlesehilfen); die Spar-Anzeige ist standardmässig aus und liegt bei den Optionen; der Edge-Knopf steht in der Karte, die schon OsmAnd anbietet.
- Der Edge nimmt den Kurs aus dem Browser nicht selbst entgegen: «schicken» heisst teilen oder speichern; der Satz unter dem Knopf sagt, wie die Datei auf den Edge kommt.
- Keine neue Funktion in `features.js`: es sind Optionen und eine Zeile der Live-Karte; die Zeile in `docs/app-stand.md` steht bei «Live-Karte».
- Die Spar-Anzeige spart Strom nur auf einem AMOLED-Bildschirm; Karte und Aufnahme laufen darunter weiter.
- Die eigene Hülle (Capacitor, GPS bei ausgeschaltetem Bildschirm) ist **nicht** gebaut (Noah «4b»: nach dem 21.12. neu prüfen).

## Entscheide (eigene Datei `docs/decisions/live-spar-edge.md`)
- 09.12.2026 / 12.12.2026: Noahs Antworten «1b 2a 3a 4b 5a» und die Aufhebung des Funktionsstopps.

## Stand im Plan (roadmap.md / vorhaben.md)
- Liste «nach dem 21.12.»: Pulszone, Spar-Anzeige und Edge-Knopf sind gebaut; die Hülle bleibt auf der Liste.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Live-Karte öffnen, Optionen › «Spar-Anzeige» einschalten, eine Fahrt starten und das Handy 2 Minuten nicht berühren: schwarzer Bildschirm mit Puls und Tempo; antippen bringt die Karte zurück.
2. Pulsgurt verbinden und unter Datenseiten › «Deine Zonen» den Maximalpuls eintragen: bei der Pulskachel erscheint ein Punkt in der Farbe der Zone.
3. Vor einer Fahrt mit Strecke «Bereit für unterwegs?» öffnen und «An den Edge schicken» tippen: Teilen-Liste (Handy) oder gespeicherte `.fit`-Datei, dazu der Satz mit der Anzahl der Abzweigungen.
