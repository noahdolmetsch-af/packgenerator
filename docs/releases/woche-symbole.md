# Woche mit Symbolen

PR folgt · 13.12.2026 · Auftrag: Noah «1-5a» (13.12.2026), Idee 5, Thread «App stylisher machen mit Symbolen»

## Was ist neu
- Auf Woche (Handy) zeigt jede Tageszeile mit Einträgen kleine Symbole (Hantel für Training, Kalender für Termin, Liste für To-do, Palme für Ferien, Schraubenschlüssel für Velo-Service) in der Farbe der Art, bis zu drei, und danach die Zahl der Einträge. Vorher stand ein Punkt je Art und das Wort «1 Eintrag».
- Ein Tag ohne Einträge sagt weiter «0 Einträge»; «heute» und Feiertage zeigen ihren Namen wie bisher.

## Was fällt weg oder rutscht tiefer
- Der farbige Punkt und das ausgeschriebene «n Einträge» in der Tageszeile (für Vorlese-Programme bleibt der Text). Die Zeile wird nicht höher.

## Selbst entschieden
- Selbsterklärend-Prüfung: Farbe und Symbol tragen zusammen die Art, die Zahl sagt wie viele; nichts über dem Inhalt, nichts überladen (höchstens drei Symbole), nichts schlechter (Zeile bleibt eine Zeile bei 320 px; Pfeil dreht sich weiter nur beim Öffnen).
- Nur Handy: am Computer stehen die Einträge ohnehin offen in der Tagesspalte.

## Entscheide (eigene Datei `docs/decisions/woche-symbole.md`)
- 13.12.2026: Noah «1-5a», Frage 3a.

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient der Klarheit; ändert keinen Plan.

## Prüfschritte (nach dem Merge)
1. Öffne Woche am Handy: ein Tag mit Einträgen zeigt Symbole und eine Zahl.
2. Tippe den Tag an: die Einträge sind offen und stimmen mit der Zahl überein.
3. Ein Tag ohne Einträge sagt «0 Einträge».
