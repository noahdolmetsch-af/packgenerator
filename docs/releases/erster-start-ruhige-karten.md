# Erster Start: ruhige Karten

PR folgt · 01.01.2027 · Auftrag: Noah «1-5a», Antwort 4a (Thread «Ersten Start der App für neue Nutzer verbessern»), Paket 2

## Was ist neu
- Auf Heute steht in den ersten Tagen höchstens eine ruhige Karte unter dem Gruss: «Speichere ein erstes Backup» (ab Tag 3), «Soll ich dich am Vorabend erinnern?» (nach der ersten geplanten Tour), «Hol deine Fahrten herein» (nach der ersten Fahrt, solange Strava fehlt).
- Jede Karte hat einen Hauptknopf (führt zur richtigen Seite) und «Nicht jetzt» (ruht 30 Tage).
- Die rote Zeile «Zeit für ein Backup» kommt bei neuen Menschen ohne jedes Backup erst nach 14 Tagen.

## Was fällt weg oder rutscht tiefer
- Die rote Backup-Zeile gleich am ersten Tag (nur für Menschen mit einem frischen ersten Start, die noch nie gesichert haben).

## Selbst entschieden
- Die rote Zeile kommt nach 14 Tagen statt nach 3: die ruhige Karte fragt ab Tag 3, und die rote Zeile soll das Netz danach bleiben, nicht dasselbe zweimal am selben Tag sagen.
- Reihenfolge der Karten: Backup, Erinnerung, Strava (Daten zuerst); nie zwei zugleich.
- «Erste Fahrt» zählt als eine Tour mit Rückblick (Beispiele zählen nicht). Die Karte verschwindet von selbst, sobald Strava verbunden, die Erinnerung an oder ein Backup gespeichert ist.
- «Wartet auf dich» unter Ich sagt zum Backup weiter wie bisher (die Ich-Seite gehört gerade einem anderen Thread).
- Fertig-Regel: Karte und Absprung (Hauptknopf) sind die Funktion selbst; kein neuer Seiteneintrag nötig; Stand der App nachgeführt.

## Entscheide (eigene Datei `docs/decisions/erster-start-ruhige-karten.md`)
- 01.01.2027: Noah «1-5a», 4a (ruhige Karten mit «Nicht jetzt», 30 Tage).

## Stand im Plan (roadmap.md / vorhaben.md)
- Erster Start: Paket 2 (ruhige Karten) umgesetzt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine frische App: am ersten Tag keine Karte, ab Tag 3 (Uhr vorstellen) die Karte «Speichere ein erstes Backup».
2. «Nicht jetzt»: die Karte ist weg und kommt 30 Tage nicht wieder.
3. Mit einer geplanten Tour und ausgeschalteter Erinnerung: die Karte «Soll ich dich am Vorabend erinnern?».
