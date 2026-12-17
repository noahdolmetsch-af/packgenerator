# Die Planung sagt nur, was bekannt ist

Auftrag: Noah 16.12.2026 «1a 2a 3a 4a 5jetzt» (UX-Entwurf «Rennplanung Soll–Ist», P0). Thread «Routenbuch für das Hope1000 erstellen».

## Was ist neu
- **Route gegen Rennliste:** Weicht die geladene Route um mehr als 15 % von der Rennliste ab, warnt der Punkt «Route» («nur ein Teil?»).
- **Kein Auto-Grün mehr** für «Anmeldung», «Velo» und «Stunden pro Tag»: sie stehen auf «angefangen … nicht geprüft»; grün wird ein Punkt nur mit deinem Haken. Solange die Route nicht geklärt ist, werden auch Schlafstrategie und Verpflegung nicht von selbst grün.
- **Die Packliste wird gelesen:** Flaschenhalter mit mehr als 6 Dingen, kein Licht oder nur Front/Rück, kein Tracker und fehlende Gewichte (Elektronik, Werkzeug, beladenes Velo) stehen als Hinweis am jeweiligen Punkt.

## Was fällt weg oder rutscht tiefer
- Die Zahl «x von 21» kann sinken: Punkte, die nur wegen einer Selbstangabe grün waren, sind jetzt «angefangen».

## Selbst entschieden
- Grenze 15 % für die Route; Licht wird nur beurteilt, wenn ein Name «Front/vorn» oder «hinten/Rück» enthält; Tracker wird am Namen erkannt.
- Daten: nichts wird gespeichert oder verändert, die Zustände werden aus den vorhandenen Daten berechnet.
- Prüfregel (Block 1): kein neuer Block, ein Satz pro Punkt; nichts überladen.

## Entscheide (eigene Datei `docs/decisions/planung-ehrlich.md`)
- 16.12.2026: Noah «1a 2a 3a 4a 5jetzt».

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert. Auf der Liste nach dem 21.12.: Quelle und «fertig» je Punkt, Szenarien.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rennen › Planung: Ein Rennen mit Rennliste-Länge und kürzerer Route zeigt am Punkt «Route» die Warnung.
2. Ein Rennen, das in der Rennliste als angemeldet steht, zeigt «Angemeldet … nicht geprüft» statt eines grünen Hakens.
3. Packliste mit vielen Dingen im Flaschenhalter: der Punkt «Taschen» warnt.
