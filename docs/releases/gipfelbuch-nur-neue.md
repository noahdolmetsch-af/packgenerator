# Gipfelbuch: Karte des Jahres, Namen ohne Trennung mitten im Wort, schneller als früher

PR (Nummer nach dem Öffnen) · 01.01.2027 · Auftrag: Noah «1a 2a 3a» (01.01.2027 22:08, Thread «Gipfelbuch mit impeccable testen»), Ideen 1, 2 und 3 in einem PR (Idee 2 erst, seit «Mein Jahr 2026» online ist)

## Was ist neu
- **Karte des Jahres (Idee 3):** Unter der Gipfel-Karte wählst du ein Jahr (der Zeitraffer). In der Zeile daneben steht jetzt «Nur neue Orte»: ein Tipp, und nur die Orte, die du in diesem Jahr zum ersten Mal besucht hast, bleiben kräftig, die anderen werden leise. «Alle Orte» holt sie zurück. Die Wahl bleibt beim Wechsel des Jahres stehen; «Heute» beendet den Zeitraffer.
- **Namen nie mitten im Wort trennen (Idee 1):** Lange Ortsnamen in der Album-Karte brechen nur noch an Leerzeichen oder an ihrem eigenen Bindestrich um, nicht mehr nach einer Silbe («Jungfrau-joch»). Ein Wort ab 11 Buchstaben wird eine Stufe kleiner gesetzt, damit es ganz auf eine Zeile passt; nur ein Wort ab 14 Buchstaben («Glaubenbielenpass») wird weiter an der Silbe getrennt, weil keine Schrift mehr passen würde.
- **Zeit hoch im Jahresvergleich (Idee 2):** Im Block «Gipfelbuch 2026» auf «Mein Jahr» steht eine neue Zeile «Schneller als früher»: «1 von 2 Orten · Testpass Nord 5:00 schneller». Verglichen wird pro Ort die schnellste Zeit hoch des Jahres mit der schnellsten aus früheren Jahren; gezählt werden nur Orte mit einer Zeit in beiden. Die Zeile nennt die zwei grössten Gewinne; ohne Vergleichsort gibt es sie nicht.

## Was fällt weg oder rutscht tiefer
- Nichts. Ohne gewähltes Jahr und in Jahren ohne neuen Ort ist die Karte wie bisher.

## Selbst entschieden
- Kein neues Fenster und keine neue Seite: ein Link in der bestehenden Zeile unter der Karte, standardmässig aus. So ist die Karte wie vorher, wer das Jahr sehen will, tippt einmal (Content first).
- Idee 2: Die Rechnung nimmt `timesUp` (dieselbe wie die Linie auf der Ortsseite), nicht eine zweite; eine neue Zahlen-Wächter-Zeile gibt es nicht, weil die Zahl nur an dieser einen Stelle steht und der Einheitstest sie von Hand nachzählt (`tests/gipfeljahr.test.js`).
- Die Rechnung liegt an einer Stelle: `newIn` in `src/lib/gipfelzeitraffer.js`, dieselbe Menge, die auch «Neu {Jahr}: …» und das Album («n neue Orte») zählen.
- Ein Wort ab 14 Buchstaben bleibt bei der Silbentrennung (sonst läge der Name über dem Rand oder nach einem beliebigen Buchstaben); ein einzelnes Wort, das auch dann nicht passt, bricht als letzte Notlösung.
- Fertig-Regel: keine eigene Seite und kein neuer Eintrag in `features.js`; Zeile in `docs/app-stand.md` bei «Gipfelbuch».
- Selbsterklärend? Ja: der Link sagt, was er tut, und wechselt seinen Namen; nichts über dem Inhalt, nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/gipfelbuch-nur-neue.md`)
- 01.01.2027: Karte des Jahres als «Nur neue Orte» im Zeitraffer; Namen nicht mitten im Wort trennen

## Stand im Plan (roadmap.md / vorhaben.md)
- Gipfelbuch: Ideen 1, 2 und 3 gebaut.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Gipfelbuch › Karte, unter der Karte ein Jahr mit neuen Orten antippen.
2. «Nur neue Orte» tippen: nur die neuen Orte dieses Jahres sind kräftig; «Alle Orte» holt die übrigen zurück.
3. Auswerten › Erreicht › Mein Jahr: im Block «Gipfelbuch» steht die Zeile «Schneller als früher» (nur mit Orten, die in diesem und einem früheren Jahr eine Zeit hoch haben).
4. Gipfelbuch › Album: ein langer Name wie «Jungfraujoch» bricht nicht mitten im Wort um.
