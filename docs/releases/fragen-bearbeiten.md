# Fragen direkt auf der Morgenseite bearbeiten

PR folgt · 13.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5a» (Thread «Wi gaht's + Datenanalyse»), Punkt 2a

## Was ist neu
- **«Bearbeiten»** am Ende der Morgen- (und Abend-)Seite von «Wi gaht's?»: jede Frage bekommt Pfeile (Reihenfolge) und ein ⋯ (Ändern mit Text, Bereich und Zeit; Ausblenden; Löschen mit Rückgängig). Ohne den Modus öffnet langes Drücken oder Rechtsklick dasselbe Menü.
- **«Eigene Frage anlegen»** im Modus: die Frage fragt zur Zeit der Runde, ohne Umweg über «Ich › Deine Fragen».
- **Aus der Fragenbank:** unter «Weitere Fragen» nimmt «Jeden Tag auf dieser Seite fragen» eine ausgeschaltete Frage auf die Seite.
- Die Reihenfolge wird gemerkt (`roundOrder`, neues Feld der Konfiguration; alte Daten bleiben gültig).

## Was fällt weg oder rutscht tiefer
- Nichts. Der Link «Deine Fragen anpassen» bleibt neben «Bearbeiten».

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter: «Bearbeiten» steht ruhig am Ende der Seite (Inhalt zuerst), der Modus zeigt eine Hilfezeile.
- «Ersetzen durch …» und «Verschieben» gibt das Menü hier nicht: Ersetzen ist «Ausblenden» plus «Aus der Fragenbank», Verschieben sind die Pfeile; der Bereich einer Frage ändert sich in «Ändern».
- Die Abend-Runde in der Tageskarte (Heute) folgt der Reihenfolge der Abendseite; ohne eigene Reihenfolge kommen die Kernfragen zuerst wie bisher.
- «Mittag» und «Woche» haben keine eigene Seite: eine Mittagszeit gehört zur Abend-Runde, eine Wochenfrage kommt in der Runde ihres Tages. Sie sind mit der Abendseite und ihrem «Bearbeiten» abgedeckt.

## Entscheide (eigene Datei)
- `docs/decisions/fragen-bearbeiten.md` (Noah «2a», 13.12.2026)

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient Klarheit und dem Leitfaden; keine Änderung an `roadmap.md` oder `vorhaben.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Morgenseite öffnen, am Ende «Bearbeiten»: Pfeile und ⋯ an jeder Frage; die erste mit dem Pfeil nach unten schieben, neu laden: sie ist noch die zweite.
2. ⋯ › Ausblenden: die Frage verlässt die Seite. «Eigene Frage anlegen», speichern: sie steht auf der Seite.
3. «Weitere Fragen» › Bereich › «Jeden Tag auf dieser Seite fragen»: die Frage rückt auf die Seite.
