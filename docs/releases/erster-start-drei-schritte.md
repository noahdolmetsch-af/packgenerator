# Erster Start in drei Schritten

PR folgt · 01.01.2027 · Auftrag: Noah «1-5a» (Thread «Ersten Start der App für neue Nutzer verbessern»)

## Was ist neu
- Das Willkommensfenster hat drei Schritte: Willkommen mit den vier Versprechen, Wohnort und Vorname, Daten mitbringen.
- Der Wohnort wird beim Start gefragt (Ort tippen, Vorschlag antippen, kein Standort-Zugriff). Das Wetter auf Heute läuft sofort.
- «Schon Daten?» (Mit Code koppeln, Backup laden) steht als eine leise Zeile oben statt als zwei grosse Knöpfe.
- Schritt 3 zeigt Strava, Fitbit, Fahrt-Datei und Backup mit je einem Knopf.
- Mit Beispielen steht auf Heute das Band «Das sind Beispiele» mit der Beispiel-Tour und «Entfernen ›».
- In «Starte hier» heisst die Zeile «Ein Rennen planen?» jetzt «Daten verbinden?».

## Was fällt weg oder rutscht tiefer
- Die zwei grossen Knöpfe «Mit Code koppeln» und «Backup laden» im normalen Willkommen: jetzt eine leise Zeile (im Fenster «Daten fehlen» bleiben sie gross).
- Die Zeile «Ein Rennen planen?» in «Starte hier»: das Muster-Rennen bleibt unter Touren › Rennen.

## Selbst entschieden
- Ein Tipp auf «Verbinden» (Strava, Fitbit, Fahrt-Datei) in Schritt 3 startet leer und öffnet die Seite; ein Satz im Fenster sagt das.
- Das Band auf Heute zeigt die Beispiel-Tour als eine Zeile (Name, Tage bis dahin, Link). Die volle Karte «Meine Tour» wird nicht nach oben geschoben, damit nichts doppelt steht und die gespeicherte Anordnung bleibt.
- Der Vorname wird nur gespeichert, wenn etwas drinsteht. «Überspringen» in Schritt 2 speichert nichts.
- «Später» ruht wie bisher 3 Tage.
- Fertig-Regel: Seite (keine neue Funktion), Absprung (Fenster und «Starte hier»), Inhalt, leerer Zustand und nächster Schritt sind mit dem Fenster selbst erfüllt; Stand der App nachgeführt.

## Entscheide (eigene Datei `docs/decisions/erster-start-drei-schritte.md`)
- 01.01.2027: Noah «1-5a» (drei Schritte, Wohnort beim Start, leise «Schon Daten?»-Zeile, ruhige Karten als Paket 2, Band auf Heute).

## Stand im Plan (roadmap.md / vorhaben.md)
- Erster Start: Paket 1 (Fenster, Band) umgesetzt, Paket 2 (ruhige Karten) folgt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Neue Installation (oder «Erster Start» mit `firstStart.ask`): drei Schritte, Ort «Zürich» wählen, Name eintragen.
2. «Mit Beispielen starten»: auf Heute steht das Band mit der Beispiel-Tour; «Entfernen ›» fragt und bietet Rückgängig.
3. «Leer starten»: in «Starte hier» steht «Daten verbinden?».
