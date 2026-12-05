# Heute: Abhaken im ersten Bildschirm

Auftrag: Noah «1-5a» 05.12.2026 (Thread «Design-Potenzial der App aufzeigen», Bereich 2, Frage 3 «a»). Ein Thema, ein PR. Abgestimmt mit dem Heute-Prototyp-Thread (Bahn frei) und dem Thread der Heute-Bausteine (Reihenfolge).

## Was ist neu
- Heute am Handy: die Frage des Moments («Frage am Morgen», am Abend «Stimmung») ist eine dünne Zeile (eine Zeile hoch statt ca. 225 px); ein Tipp öffnet die Karte mit den Antworten. Bereits beantwortete Fragen und der Computer bleiben wie sie waren.
- «Heute abhaken» steht jetzt vor «Für heute» (Reihenfolge der Bausteine: Frage 3, Abhaken 4, Für heute 5, Favoriten 20). Am Handy (390 × 844) beginnt es bei ca. 310 px statt 824 px und ist ganz im ersten Bildschirm.

## Was fällt weg oder rutscht tiefer
- «Für heute» (mit Meditation) rutscht unter «Heute abhaken» (am Handy und am Computer).
- Die Antwortknöpfe der Frage des Moments sind am Handy einen Tipp weiter (erst die Zeile antippen).

## Selbst entschieden
- Die Reihenfolge gilt auch am Computer (ein Wert pro Baustein); «Heute abhaken» behält dort seine eigenen Grössen.
- Die dünne Zeile zeigt nur die Frage (mit «…», wenn sie lang ist); «Heute nicht» und «Weitere Fragen» stehen in der geöffneten Karte.

## Entscheide (eigene Datei `docs/decisions/heute-abhaken-oben.md`)
- 05.12.2026: Frage dünn, Abhaken zuerst (Noah «1-5a», 3a; ersetzt «Für heute vor Heute abhaken», Noah 24.11./29.11.2026).

## Stand im Plan (roadmap.md / vorhaben.md)
- Design-Analyse 05.12.: Bereich 2 mit diesem PR.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute am Handy: unter den Chips eine dünne Zeile mit der Frage, darunter «Heute abhaken» ganz sichtbar.
2. Die dünne Zeile antippen, eine Antwort tippen: gespeichert.
3. Weiter unten: «Für heute», dann Favoriten.
