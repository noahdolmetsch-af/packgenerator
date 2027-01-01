# Rhythmus-Erinnerung

PR folgt · 01.01.2027 · Auftrag: Noah «alles umsetzen, mit Bildern vorher» (Thread «Flow-Startseite mit impeccable testen»); Bilder in `notes/impeccable-flow-2027-01-01/runde3-rhythmus/`

## Was ist neu
- **Schalter «Dein Rhythmus»** in der Karte «Täglich» (Erinnerungen › Aufs Handy), am Anfang aus, Zeit 17:00 änderbar.
- **Die Nachricht:** an einem Wochentag, an dem du an mindestens 4 der letzten 8 Wochen dieselbe Aktivität gemacht hast, sagt sie «Freitags machst du meist «Gym». Heute ist es noch offen.» Nicht an einem Tag, an dem sie schon erledigt ist.
- **Gerechnet auf dem Gerät** (`src/lib/push/rhythmus.js`, `push/client.js`) aus den Haken; der Server bekommt nur den fertigen Text. Geplant nur heute und die nächsten 2 Tage, die Liste entsteht bei jedem Öffnen der App neu.
- Nicht dabei: «Alltag» (Zähneputzen u. ä.) und Aktivitäten, die ohnehin fast täglich laufen (an 5 Wochentagen je mindestens 3 Mal); die haben andere Erinnerungen.

## Was fällt weg oder rutscht tiefer
nichts

## Selbst entschieden
- Mindestens 4 von 8 Wochen, damit ein Zufall keine Regel wird; nur 3 Tage im Voraus, damit keine alte Nachricht kommt, wenn du später etwas abhakst.
- Der Text nennt nur den Namen, den du der Aktivität gegeben hast; nie einen Körperwert (Leitsatz: «alles bleibt bei dir»).
- Selbstprüfung «erklärt sich die Seite selbst»: eine Zeile in der bestehenden Karte «Täglich», nichts über dem Inhalt, nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/rhythmus-erinnerung.md`)
- 01.01.2027: Noah «alles umsetzen, mit Bildern vorher».

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts betroffen
