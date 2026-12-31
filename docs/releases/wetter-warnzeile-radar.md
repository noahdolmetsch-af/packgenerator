# Wetter: Warnzeile auf «Jetzt», Reiter «Radar», Webcams-Leerzustand

PR folgt · 30.12.2026 · Auftrag: Noah «1-5a», Frage 5a und Kleinigkeiten (Thread «Wetter-Bereich mit impeccable testen»), Befunde F7, F8, F9 des Berichts `notes/impeccable-wetter-2026-12-29/bericht.md`

## Was ist neu
- Wetter › Jetzt: In der Karte «Heute» steht eine ruhige Zeile mit der Wetterwarnung deiner Region (ab gelb) und im Winter der Lawinenstufe; ein Tipp öffnet «Hinweise» an ihrem Teil. Ohne eingerichtete Hinweise oder ohne Region steht nichts da.
- Hinweise (Ich › Erinnerungen › Hinweise): Die Karte «Was die App noch wissen sollte» steht am Ende statt vor den Warnungen.
- Der Wetter-Reiter «Radar und Kameras» heisst «Radar»; die vier Reiter stehen am Handy in einer Zeile (bei grosser Schrift etwas enger), «Rückblick» steht nicht mehr allein in der zweiten Zeile.
- «Meine Webcams» ohne Webcam: «Noch keine Webcams» und der Knopf zum Hinzufügen kommen zuerst, die Erklärungen danach.

## Was fällt weg oder rutscht tiefer
- Weg: der Name «Radar und Kameras» für den Reiter (die Kameras sind weiter in diesem Reiter).
- Tiefer: die Karte «Was die App noch wissen sollte» (ans Ende der Hinweise); die Erklärungen und die Zeile «Webcams auf der Live-Karte» in «Meine Webcams» (unter das Formular).

## Selbst entschieden
- Die Warnzeile zeigt im Wetter schon gelbe Warnungen (Stufe 2), auf Heute bleibt es bei orange; Lawinenstufe in der Saison jede Stufe.
- Die Zeile «Webcams auf der Live-Karte» zog ich unter das Formular, damit im Leerzustand nichts vor dem Knopf steht.
- Selbstprüfung «erklärt sich die Seite selbst»: besser (Warnung dort, wo man das Wetter anschaut; kürzerer Name), nichts überladen (eine Zeile, nur wenn etwas gilt).

## Entscheide (eigene Datei `docs/decisions/wetter-warnzeile-radar.md`)
- 30.12.2026: Frage 5 mit a.

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts betroffen

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Wetter › Jetzt (mit Region unter «Hinweise»): bei einer Warnung eine Zeile mit Warnsymbol in der Karte «Heute».
2. Ich › Erinnerungen › Hinweise: «Was die App noch wissen sollte» ganz am Ende.
3. Wetter › Radar: Reiter heisst «Radar»; «Meine Webcams» zeigt bei leerer Liste zuerst «Noch keine Webcams».
