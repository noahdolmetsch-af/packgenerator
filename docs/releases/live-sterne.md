# Live-Karte: deine Sterne auf der Karte und bei «Rast suchen»

PR folgt · 13.12.2026 · Auftrag: Noah «1a 2a 3a 4b 5a» (Thread «Live-Navigation: was sie heute kann»), gebaut auf dem gemeinsamen Stern (PR 2325, Thread «Routenbuch für das Hope1000 erstellen»)

## Was ist neu
- **Sterne auf der Karte:** Ein Ort, den du mit einem Stern markiert hast, ist auf der Live-Karte ein Stern in der Farbe seiner Art (Muss rot, Wenn ich zu müde bin violett, Vielleicht grau), von jedem Zoom an.
- **Stopp-Liste und «Rast»:** Die Zeile nennt die Art des Sterns, jeder Stopp hat den Stern-Knopf (ein Tipp setzt oder nimmt den Stern; Art und Notiz änderst du im Routenbuch). Die Zeile «nächster Stopp» trägt einen kleinen Stern.
- **«Rast suchen» stellt Sterne vorne:** zuerst Muss, dann Wenn ich zu müde bin, dann Vielleicht, dann die geplanten und die übrigen Orte; ein Bett mit Stern zählt mit; geschlossene Orte bleiben hinten.
- **Keine Ansage** und nichts in der Spar-Anzeige (Noah «4b»).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Selbsterklärend, nichts überladen, nichts schlechter: eine Zeile bekommt nur den Stern-Knopf und ein Wort; nichts steht über dem Inhalt; die Sterne speichert die Live-Karte nicht selbst, sie liest den einen Speicher (`orte/sterne.js`, Einstellung `ort-sterne`, geht mit dem Backup).
- Ein neuer Stern aus der Live-Karte hat die Art «Muss» (wie überall); die Art ändert man im Routenbuch.
- Die Karte zeichnet einen Ort mit Stern nur als Stern (statt als Symbol seiner Art); die Zeile in der Liste nennt die Art weiter.
- Es werden nur Orte mit Stern gezeigt, die die Live-Karte gerade kennt (entlang der Strecke oder um dich); Sterne anderer Strecken erscheinen nicht.
- Keine neue Funktion in `features.js` und kein neuer Name: «Stern» steht schon in `docs/namen.md`.

## Entscheide (eigene Datei `docs/decisions/live-sterne.md`)
- 13.12.2026: Noahs Antworten «1a 2a 3a 4b 5a».

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Live-Karte mit einer Strecke öffnen, Fahrt starten, das Blatt hochziehen und bei einem Stopp den Stern tippen: die Zeile sagt «Muss», die Zeile des nächsten Stopps zeigt einen Stern, auf der Karte ist der Ort ein roter Stern.
2. «Rast suchen» öffnen: Orte mit Stern stehen vorne.
3. Stern nochmals tippen: weg. Im Routenbuch des Rennens ist derselbe Stern zu sehen.
