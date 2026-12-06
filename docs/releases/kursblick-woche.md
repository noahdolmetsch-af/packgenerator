# Kursblick: die Woche in Zahlen

Auftrag: Noah «kursblick ausbauen», «1a 2b 3a 4b» (06.12.2026): nach «Meine Anlagen» der Samstags-Rückblick, **zuerst die Zahlen** (Text zu Ereignissen folgt nur, wenn der geplante Lauf nichts kostet). Früher: Noah 01.12.2026 «jeden Samstag … in der App, nicht im Chat», Silber, Platin und Palladium einzeln, eine Zeile nur bei mehr als 5 % in einer Woche («6»).

## Was ist neu
- Karte **«Die Woche in Zahlen»** auf dem Start von Kursblick (`#/kurse`, unter der Liste, `Wochenblick.svelte`, Rechnen in `woche.js`): SMI, Welt-ETF, Gold, Silber, Platin, Palladium und USD/CHF, je mit dem Schlusskurs, einer kleinen Linie und der Veränderung in Prozent gegen den Schlusskurs eine Woche davor (Wochenende: der Freitag zählt).
- Eine Bewegung von **mehr als 5 %** (auf oder ab) steht in einem Satz oben auf der Karte und ist in ihrer Zeile unterstrichen.
- Die Kurse kommen wie überall in Kursblick vom Kursdienst; die letzte Antwort bleibt auf dem Gerät (offline sichtbar). Es wird nichts Persönliches gesendet, nur der Name des Werts.

## Was fällt weg oder rutscht tiefer
- nichts. Die Karte steht unter der Liste «Was ich verfolge», vor «Meine Zahlen» und dem Vergleich.

## Selbst entschieden
- «Heute-Zeile nur bei mehr als 5 %» (Noah «6») lese ich als **Satz auf der Karte im Start von Kursblick**, nicht als neue Kachel auf Heute der ganzen App (Heute lädt keine Kurse; eine Kachel dort wäre ein Netzaufruf bei jedem Start). Falls Noah die Zeile doch auf Heute will, ist das ein eigener Schritt.
- Die Woche ist «letzter Schlusskurs gegen den Schlusskurs am oder vor dem Tag eine Woche früher», nicht «Montag bis Freitag», damit sie bei Feiertagen nicht leer wird.
- Der Text zu Ereignissen (Zinsen, Kriege, Entscheide, mit Quellen) ist **nicht** Teil dieses PR: erst die Zahlen, dann Prüfung, ob der geplante Lauf gratis ist (Noah «2b»); sonst bleibt es bei den Zahlen.

## Stand im Plan (roadmap.md / vorhaben.md)
- Kursblick (vorhaben.md): Wochenrückblick Teil Zahlen gebaut; offen: Text zu Ereignissen (Lauf prüfen), Zweitquellen und Teuerung (Server).

## Backup
- Keine Änderung an Daten, Backup, Sync oder `api/`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick öffnen: unter der Liste steht «Die Woche in Zahlen» mit sieben Zeilen.
2. Jede Zeile zeigt eine Veränderung in Prozent; hat sich ein Wert um mehr als 5 % bewegt, steht er im Satz oben auf der Karte.
