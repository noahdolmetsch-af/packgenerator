# Dein Puls und deine Meditation

Auftrag: Noah 13.12.2026 «fitbit puls nutzen, um intelligente analysen vor, während und danach … mich interessiert sehr, wie sich mein ruhepuls und puls mit der meditation verändert», «1 pro sitzung: alles plus gesamter verlauf (als diagramm, mit mouseover) und anzeige von tiefstem puls», «2 Auswerten: alle und mindestpuls jeder sitzung, und weitere auswertungen?», «Zeitpunkt jetzt» (Thread «Meditation mit YouTube-Playlist ausbauen»).

## Was ist neu
- **Eine Sitzung** (`MedPuls.svelte`, Rechnung `src/lib/flow/medpuls.js`): Karte «Puls» mit vor dem Start, tiefster (und wann), am Ende und nach dem Ende, einem Satz und dem ganzen Verlauf als Diagramm zum Zeigen (Maus) und Tippen. Der tiefste Punkt ist markiert, Start und Ende sind eingezeichnet.
- **Muster** (`MedPulsAuswertung.svelte`): jede Sitzung mit tiefstem Puls und Durchschnitt davor (Diagramm, Tipp öffnet die Sitzung, «Als Tabelle»), Übersicht, Knopf «Puls der Uhr laden», «Wann sinkt der Puls am meisten?» (Dauer, Tageszeit) und der Ruhepuls an Tagen mit und ohne Meditation.
- Daten: derselbe Serveraufruf wie beim Training der Uhr (`hr-curve`, Fenster 10 Min vor dem Start bis 3 Min nach dem Ende); kein neues Recht bei Google, kein neues Datenfeld im Backup. Auf dem Gerät in `db.meta` (`med.puls.<id>`), nie im Backup oder Abgleich.

- **Sitzungen löschen und ordnen** (Noah «1-4a»): beim vorzeitigen «Beenden» gibt es «Nicht speichern» (nichts wird gespeichert); der Abschluss-Bildschirm hat «Diese Sitzung löschen» (sofort weg, mit «Rückgängig»); jede Zeile des Protokolls hat das «⋯»-Menü (Ändern, Löschen); die Zeilen nennen den tiefsten Puls und die Liste lässt sich nach Neueste, Längste oder Tiefster Puls ordnen. «5b»: kein Aufräum-Vorschlag.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Der Puls kommt erst nach dem nächsten Abgleich der Uhr mit dem Handy; vorher sagt die Karte das und bietet «Noch einmal prüfen» an. Fehlt nur die Zeit nach dem Ende, wird eine frische Sitzung später einmal neu gefragt.
- Der «tiefste Puls» ist die tiefste Strecke der Uhr (Mittel über 10 bis 20 Sekunden), kein einzelner Schlag.
- Der Ruhepuls-Vergleich schreibt «ein Vergleich, kein Beweis» und braucht je 5 Tage mit und ohne Meditation.
- Kein neuer Eintrag in `features.js`: die Karte steht auf der Seite der Sitzung, der Auswertungsteil in den Mustern (Absprung dort schon vorhanden).
- Selbsterklärend: die Karte steht unter der Uhr der Sitzung, nichts davor; ohne Daten sagt sie warum.

## Entscheide
- 13.12.2026: siehe `docs/decisions/meditation-puls.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Meditation › Sitzungen › eine Sitzung mit dem Timer öffnen: Karte «Puls» mit Zahlen und Diagramm; mit der Maus auf das Diagramm zeigen.
2. Meditation › Muster › «Puls und Meditation»: «Puls der Uhr laden», dann Diagramm und Tabelle.
