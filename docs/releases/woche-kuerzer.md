# Auswerten › Woche ist am Handy kürzer

PR (Nummer folgt) · 01.12.2026 · Auftrag: Fund F-14 des täglichen impeccable-Laufs (Thread «Abhaken auf einen Blick verbessern»)

## Was ist neu
- **Auswerten › Woche ist am Handy nur noch etwa ein Fünftel so lang:** rund 2'550 statt 12'700 px (mit deinem Backup gemessen). Am Computer bleiben alle Karten offen wie bisher (Noah: «links besser als rechts»).
- Am Handy steht nur «Dein Tag und deine Woche» offen (dazu die Karte zur zu langen Uhr-Aufzeichnung, wenn es sie gibt). Danach vier Zeilen mit einem Satz darunter: «Haken-Verlauf», «Was auffällt», «Zeitraum und Bericht», «Wochenrückblick». Ein Tipp klappt die Karte auf; die Wahl wird am Gerät gemerkt.
- Die Sprungleiste unter dem Titel öffnet die Zeile und springt dorthin. Eine Adresse mit einer Woche (zum Beispiel aus dem Rückblick) öffnet den Wochenrückblick.

## Was fällt weg oder rutscht tiefer
- Am Handy sind die Karten «Haken-Verlauf», «Was auffällt», Tagestotal, Wochenpensum, der Bericht und der Wochenrückblick erst nach einem Tipp zu sehen.
- Am Computer steht «Was auffällt» jetzt über Tagestotal und Wochenpensum (vorher darunter) und die Karte zur zu langen Uhr-Aufzeichnung direkt unter «Dein Tag und deine Woche».
- «Was auffällt» steht jetzt über Tagestotal und Wochenpensum (vorher darunter).

## Selbst entschieden
- Vorhandene Zeilen-Karte (`CardFold`, wie «Alles hier») genutzt, mit leisem Zweitsatz. «Zeitraum und Bericht» fasst die Karten zusammen, die denselben Zeitraum-Schalter brauchen.
- Kein Chip «Wochenrückblick» in der Sprungleiste (am Computer würde die Reihe sonst abgeschnitten).
- Zehn bestehende Tests öffnen die Karten selbst (`__pgCardsOpen`), weil sie die Karten prüfen; ein neuer Test `woche-falten.spec.js` prüft die Zeilen.

## Entscheide (eigene Datei `docs/decisions/woche-kuerzer.md`)
- 01.12.2026: Variante a nur am Handy, Computer wie vorher (Karte «Computer wie vorher, Handy Zeilen»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Handy Auswerten › Woche öffnen: oben «Dein Tag und deine Woche», darunter vier Zeilen.
2. Auf «Haken-Verlauf» tippen: die Karte klappt auf; neu laden, sie bleibt offen. Oben auf den Chip «Wochenpensum» tippen: «Zeitraum und Bericht» klappt auf und die Seite springt dorthin.
