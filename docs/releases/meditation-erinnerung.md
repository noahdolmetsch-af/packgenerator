# Erinnerung zum Sitzen

Auftrag: Noah 13.12.2026 «eine leise Erinnerung zu deiner Lieblingszeit (täglich um 6:45 Uhr mit Text "early morning sitting 15 mins - ERLEDIGT?")» (Thread «Meditation mit YouTube-Playlist ausbauen»).

## Was ist neu
- Ein Eintrag «Meditation» in der gemeinsamen Liste `DAILY` (`src/lib/push/taeglich.js`, gebaut im Thread «Wi gaht's»): Schalter und Zeit in der Karte «Täglich» auf Ich › Erinnerungen aufs Handy, am Anfang 6:45, Text «early morning sitting 15 mins - ERLEDIGT?», Tipp öffnet die Meditation.
- Zur gleichen Zeit wie die Frage am Morgen wird es eine Mitteilung. An einem Tag mit einer Sitzung (`flowLog`) kommt sie nicht (`meditationDone` in `push/client.js`).
- Einstellungen: Schalter `meditation` in `push`, Zeit in `meditationRemind` (wie die Frage am Morgen, in Backup und Abgleich der Einstellungen). Kein `api/`, kein neues Schema.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Der Schalter ist wie alle Hinweise am Anfang aus; Noah schaltet ihn selbst ein.
- Selbsterklärend: die Zeile steht in der bestehenden Karte «Täglich», kein neuer Block.

## Entscheide
- 13.12.2026: siehe `docs/decisions/meditation-erinnerung.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Erinnerungen aufs Handy › «Täglich»: Zeile «Meditation» einschalten, Zeit 06:45; auf 06:30 stellen, Seite neu laden.
