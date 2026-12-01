# Kursblick Gold-Seite: Referenzwert und Tabelle «Heute gegenüber früher»

30.11.2026 · Auftrag: Noah «ich bin unzufrieden mit dem aktuell stand kurtblick … zeig mir die einfachste und beste lösung», «1a 2a 3a» und «1b 2a 3a 4b 5a» (Thread «Kursblick»). Erster Schritt nach dem klickbaren Entwurf.

## Was ist neu
- **Karte «Mein Referenzwert»** ganz oben auf der Gold-Seite: Referenztag (Standard 1. Nov. 2026) und Betrag des Einkaufs (Standard CHF 500), beide änderbar. Sie zeigt, was dieser Betrag am Referenztag an Gold war (Gramm) und was er heute wert ist, mit Franken und Prozent. Wird mit jedem neuen Schlusskurs neu gerechnet (`rechnen.js` `einkaufWert`; Einstellung `kurse.einkauf`, privat auf dem Gerät).
- **Tabelle «Heute gegenüber früher»** (`GoldTabelle.svelte`): 3 Tage, 1 und 2 Wochen, 1, 2, 3, 6, 12, 18, 24 Monate, 3, 5, 10 Jahre; je Zeile der Preis damals, die Veränderung in Prozent und ein Balken «Lage» (wo der heutige Preis zwischen dem tiefsten und höchsten Schlusskurs dieses Zeitraums steht; `lageImZeitraum`). Auf dem Handy (schmal) fehlt die Spalte «Lage».
- **Verlauf darunter:** ein Tipp auf eine Zeile zeigt ihren Verlauf unter der Tabelle (Standard 1 Monat).
- **Zeilen änderbar:** «Eigener Zeitraum» fügt eine Zeile hinzu, «Zeilen ändern» zeigt bei jeder Zeile ein ×, Löschen fragt und bietet Rückgängig, «Übliche Zeilen zurückholen» (Einstellung `kurse.zeilen`).

## Was fällt weg oder rutscht tiefer
- Der Verkaufsrechner («Was ein Verkauf bringt») stand ganz oben, steht jetzt unter dem Verlauf.
- Die Zeitraum-Knöpfe über dem Verlauf der Gold-Seite sind weg: Der Zeitraum wird in der Tabelle gewählt (auf Heute bleiben die Knöpfe).
- Die Karte «Referenztag» ist in «Mein Referenzwert» aufgegangen; die Tabelle «Alle Zeiträume auf einen Blick» (Vortag bis 40 Jahre) ist durch die neue Tabelle ersetzt (Vortag, 20 und 40 Jahre fehlen, dafür kommen 3 Tage, 2 Wochen, 2, 18 und 24 Monate und die eigenen Zeilen dazu).

## Selbst entschieden
- Der Standardverlauf unter der Tabelle ist 1 Monat (Zeile «1 Monat»), weil das Noahs Referenztag am nächsten liegt.
- Auf dem Handy fehlt die Lage-Spalte, damit die Tabelle nicht breiter als der Bildschirm wird; der Balken steht auf dem Computer.
- Fertig-Regel: kein neuer Ort, darum keine neue Seite, kein neuer Absprung (Gold-Reiter und Heute-Karte bleiben der Weg); der leere Zustand der Tabelle sagt, wie man Zeilen zurückholt; `docs/app-stand.md` ist ergänzt.

## Entscheide
- `docs/decisions/kursblick-gold-seite.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Kursblick (vorhaben.md): Gold-Seite vereinfacht; die Wunschliste als eigener Reiter, die Kopfzeile mit dem Depotwert, Zweitquellen und die Kostenanalyse folgen als kleine Schritte (Entwurf von Noah angenommen).

## Backup
- Zwei neue Einstellungen (`kurse.einkauf`, `kurse.zeilen`), keine Schema-Änderung (Dexie-Tabelle `settings`); fehlen sie, gelten CHF 500 und die üblichen Zeilen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick › «Gold»: oben steht «Mein Referenzwert» mit CHF 500 und dem heutigen Wert.
2. Betrag auf 1000 ändern: der Wert verdoppelt sich; nach dem Neuladen bleibt er.
3. In der Tabelle auf «3 Monate» tippen: der Verlauf darunter wechselt auf 3 Monate.
4. «Zeilen ändern», eine Zeile entfernen, «Rückgängig» tippen; «Eigener Zeitraum», 45 Tage hinzufügen.
