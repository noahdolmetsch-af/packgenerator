# Von «Zählen?» zur Einheit der Uhr

Auftrag: Noah 06.12.2026 «Weiter» (Thread «Fitbit-Einheiten mit Puls»); der Schritt war im ersten Steckbrief als «noch nicht mitgezogen» vorgeschlagen.

## Was ist neu
- Eine aufgeklappte Zweifelszeile in der Karte «Zählen?» (Aktiv › Meine Aktivitäten) hat einen Link «Einheit der Uhr mit Puls ansehen». Er öffnet die Seite der Einheit (Zahlen, Pulszonen, Puls über die Zeit); damit entscheidet man «Zählen» oder «Nicht zählen» mit einem Blick.
- Der Vorschlag der Uhr trägt dafür die Art der Einheit mit (`type`, `suggestions` in `src/lib/flow/fitbittraining.js`).

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend / nicht überladen / nicht schlechter: ein Link in der schon geöffneten Zeile, nichts neu über dem Inhalt, die Karte bleibt gleich lang, solange man nichts öffnet.
- Nur die Zweifelszeilen, nicht die Zeilen unter «Zählen?» pro Sportart: sie sind ohnehin Tipps ohne Zweifel.
- «Diese Woche» auf Heute und Auswerten › Woche bleiben ungeändert (Orte anderer Threads).

## Entscheide
- Keine eigene Entscheid-Datei: kleine Entscheidung des Threads (Noah 05.12. «1-5a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Aktiv › Meine Aktivitäten, in «Zählen?» eine Zeile unter «Zum Prüfen» aufklappen: Link «Einheit der Uhr mit Puls ansehen».
2. Tippen: die Seite der Einheit öffnet sich; Zurück bringt dich zur Karte.
