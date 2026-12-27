# Alle Seen

PR (Nummer folgt) · 23.12.2026 · Auftrag: Noah «1a 2b 3a 4b 5a und c» (Thread «Seen-Challenge und Sammeln in der App»), Schritt 1 von 4

## Was ist neu
- Neuland kennt rund 1060 benannte Seen, Stauseen und Weiher der Schweiz (vorher 61), aus OpenStreetMap, offline in der App.
- Chip «Seen» in Neuland: die Karte «Ziel: alle Seen» mit «x von y», neu in diesem Jahr, zwei Stufen («Vorbeigefahren» und «Am See gewesen»), den Bergseen ab 1500 m und den Kantonen mit den meisten offenen Seen.
- Im Fenster eines Sees: «Ich war am See» (mit Tag) und «Nur vorbeigefahren».
- Heute: die ruhige Zeile «Seen: x von y» unter den Gemeinden.

## Was fällt weg oder rutscht tiefer
- nichts. Die kleinen Weiher (unter 0,1 km², ohne Wikipedia-Eintrag, rund 720) sind zuerst ausgeblendet; ein Kästchen in der Karte schaltet sie dazu.

## Selbst entschieden
- Selbsterklärend: die Karte steht nur im Chip «Seen», nicht über den anderen Sammlungen; die Zeile auf Heute hat «Ausblenden».
- Die Daten sind fest eingebaut statt wöchentlich geladen (offline, kein Fehlerfall).
- Fertig-Regel: Seite (`f.seenziel`), Absprung (die Zeile auf Heute, folgt mit den Tourenvorschlägen in Schritt 2), Gut zu wissen, leere Ansicht (kein See eingeschaltet: «Ohne Sammlung»-Meldung von Neuland), nächster Schritt (kommt mit Schritt 3), app-stand.

## Entscheide (eigene Datei `docs/decisions/seen-ziel.md`)
- 23.12.2026: Wahl «1a 2b 3a 4b 5a und c», siehe Datei.

## Stand im Plan (roadmap.md / vorhaben.md)
- Seen-Challenge: Schritt 1 von 4 (Schritt 2 Tourenvorschläge, 3 unbekannte Seen und Seen-Runde, 4 gleiche Behandlung für andere Sammlungen).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Neuland öffnen, Chip «Seen» wählen: die Karte «Ziel: alle Seen» steht über der Liste.
2. Einen See öffnen, «Ich war am See» tippen: in der Liste steht «Schon da gewesen».
3. «Auch kleine Weiher und Teiche» einschalten: die Gesamtzahl wächst.
4. Auf Heute: unter den Gemeinden steht «Seen: x von y».
