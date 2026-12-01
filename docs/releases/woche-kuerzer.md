# Auswerten › Woche ist kürzer

PR (Nummer folgt) · 01.12.2026 · Auftrag: Fund F-14 des täglichen impeccable-Laufs (Thread «Abhaken auf einen Blick verbessern»)

## Was ist neu
- **Auswerten › Woche ist nur noch etwa ein Fünftel so lang:** am Handy rund 2'550 statt 12'700 px, am Laptop rund 1'900 statt 9'900 px (mit deinem Backup gemessen).
- Offen steht nur «Dein Tag und deine Woche» (dazu die Karte zur zu langen Uhr-Aufzeichnung, wenn es sie gibt). Danach vier Zeilen mit einem Satz darunter: «Haken-Verlauf», «Was auffällt», «Zeitraum und Bericht», «Wochenrückblick». Ein Tipp klappt die Karte auf; die Wahl wird am Gerät gemerkt.
- Die Sprungleiste unter dem Titel öffnet die Zeile und springt dorthin. Eine Adresse mit einer Woche (zum Beispiel aus dem Rückblick) öffnet den Wochenrückblick.

## Was fällt weg oder rutscht tiefer
- Die Karten «Haken-Verlauf», «Was auffällt», Tagestotal, Wochenpensum, der Bericht und der Wochenrückblick sind erst nach einem Tipp zu sehen.
- «Was auffällt» steht jetzt über Tagestotal und Wochenpensum (vorher darunter).

## Selbst entschieden
- Vorhandene Zeilen-Karte (`CardFold`, wie «Alles hier») genutzt, mit leisem Zweitsatz. «Zeitraum und Bericht» fasst die Karten zusammen, die denselben Zeitraum-Schalter brauchen.
- Kein Chip «Wochenrückblick» in der Sprungleiste (am Computer würde die Reihe sonst abgeschnitten).
- Zehn bestehende Tests öffnen die Karten selbst (`__pgCardsOpen`), weil sie die Karten prüfen; ein neuer Test `woche-falten.spec.js` prüft die Zeilen.

## Entscheide (eigene Datei `docs/decisions/woche-kuerzer.md`)
- 01.12.2026: Wahl von Noah in der Karte (a/b/c) steht dort.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Woche öffnen: oben «Dein Tag und deine Woche», darunter vier Zeilen.
2. Auf «Haken-Verlauf» tippen: die Karte klappt auf; neu laden, sie bleibt offen. Oben auf den Chip «Wochenpensum» tippen: «Zeitraum und Bericht» klappt auf und die Seite springt dorthin.
