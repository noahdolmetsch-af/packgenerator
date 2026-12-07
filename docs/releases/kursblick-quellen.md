# Kursblick: zweite Quellen für Dollar, Krypto und Teuerung

PR folgt · 06.12.2026 · Auftrag: Noah «4b» (06.12.2026, «kursblick ausbauen»); Backup von Noah 06.12.2026 19:10 liegt bereit (privat)

## Was ist neu
- **Dollarkurs (`usdchf`):** Yahoo, Stooq, neu die EZB (Referenzkurse, Franken je Euro geteilt durch Dollar je Euro, ab 1999) als dritte Quelle.
- **Bitcoin und Ether (`y:BTC-USD`, `y:ETH-USD`):** neu CoinGecko als zweite Quelle (365 Tage, ein Wert pro Tag).
- **Teuerung (`lik`):** neu zuerst das Bundesamt für Statistik (Landesindex der Konsumentenpreise, Gesamtindex, ein Wert pro Monat, auf den 15. gesetzt), danach die Weltbank (ein Wert pro Jahr) als Ausweich. «Gold nach Teuerung» (`teuerung.js`) rechnet mit beiden gleich, die Karte nennt die Quelle und den Rhythmus.
- Reiter Quellen: Text nennt die neuen Quellen, unter jedem Kurs steht die Quelle, die geantwortet hat (`quellen.js`).

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Keine Änderung an Datenbank, Backup oder Sync; `api/` ändert nur, woher Kurse kommen. Das Backup von Noah war trotzdem Voraussetzung (Regel für `api/`).
- Die Formate der drei Dienste sind von der Testmaschine aus nicht abrufbar (Proxy sperrt sie). Die Teile sind gegen die dokumentierten Formate und erfundene Antworten getestet; fällt eine Quelle aus oder liefert Unerwartetes, gilt die nächste in der Reihe (Teuerung: Weltbank, Dollar: Yahoo, Stooq, Krypto: Yahoo). Nach dem Merge wird jede Antwort einmal über den echten Server abgerufen.
- Teuerungsbasis: Bei den Monatswerten steht der Wert des 1. Juli des gewählten Jahres statt des Jahresmittels; der Unterschied ist klein und gilt für Nenner und Zähler gleich.
- Die Ereignis-Zeile des Wochenrückblicks bleibt aus, bis Noah einen geplanten Lauf will.

## Entscheide
- 06.12.2026: zweite Quellen (`docs/decisions/kursblick-quellen.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- Kursblick «Ausbau» (Noah 06.12.2026): Server-Teile gebaut; offen bleibt der geplante Lauf für den Ereignistext.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick › Quellen: der Text nennt EZB und CoinGecko, unter jedem Kurs steht die Quelle.
2. Kursblick › Gold › «Gold nach Teuerung»: Jahr wählen, die letzte Zeile nennt Bundesamt für Statistik und «ein Wert pro Monat» (oder Weltbank).
