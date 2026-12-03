# Tour-Seite: Velo mit Taschen und Zahlen mit Herkunft

PR 2005 · 02.12.2026 · Auftrag: Noah «3a» und «4a» (Thread «Packen nach Taschen am Bike ausbauen»; gebündelt, gleiche Seite, Noah «1a 2b» 01.12.2026)

## Was ist neu
- Tour-Seite, Teil «Gepäck»: das Velo mit den Taschen der Tour als Zeichnung, jede Tasche mit Gewicht; ein Tipp auf eine Tasche öffnet die Packliste der Tour.
- Karte mit den Tageswerten: die Stunden, die du selber eingetippt hast, heissen «geplant 20 h»; die Fahrzeit aus Strecke und Tempo bleibt «Fahrzeit».
- Wetterstreifen «Wetter entlang der Route»: der Temperaturbereich sagt «entlang der Route 1–7 °C».

## Was fällt weg oder rutscht tiefer
- nichts (die Textzeilen des Gepäcks stehen unter der Zeichnung)

## Selbst entschieden
- Tour ohne Taschen-Setup: keine Zeichnung.
- Nur zwei Beschriftungen geändert; die anderen Temperaturbereiche heissen schon klar (`docs/decisions/tour-seite.md`).

## Entscheide (eigene Datei `docs/decisions/tour-seite.md`)
- 01.12.2026: «3a» Velo mit Taschen auch auf der Tour-Seite; «4a» Zahlen der Tour-Seite sagen, woher sie kommen

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tour-Seite einer Tour mit Velo und Taschen öffnen: unter «Gepäck» steht die Zeichnung «Velo und Taschen» über den Zeilen; ein Tipp auf eine Tasche öffnet die Packliste.
2. Tour-Seite einer geplanten Tour mit Strecke und eigenen Stunden: Karte «Pro Tag» zeigt «geplant … h».
3. «Wetter entlang der Route» laden: die Zeile sagt «entlang der Route …».
