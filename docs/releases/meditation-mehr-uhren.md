# Mehr Uhren für deine Meditation

Auftrag: Noah 13.12.2026 «1a 2a 3a 4a 5a» (Thread «Meditation mit YouTube-Playlist ausbauen»).

## Was ist neu
- «Mehr Uhren» in der laufenden Sitzung: drei weitere Sanduhren, Schnecke, Kerze, Badewanne mit Ente, Pflanze, Atem-Kreis; die Wahl wird gemerkt und steht auch in den Vorlagen (`ClockFace.svelte`, Auswahl in `SessionView.svelte`, Namen in `flowmed.js` `CLOCK_NAMES`).
- Sanduhr genauer: der Sand folgt dem Rauminhalt (`src/lib/medglass.js`, Test `tests/medglass.test.js`).
- «Zeit ausblenden» bei jeder Uhr, auch für «nächster Klang» und in der laufenden Sitzung; die kleine Uhr sagt dann «läuft gerade».
- «Beenden» vor der Zeit fragt einmal nach; der Abschluss sagt «6 von 20 Minuten.» und die genaue Zeit.

## Was fällt weg oder rutscht tiefer
- Bei ausgeblendeter Zeit steht «nächster Klang» nicht mehr da (vorher blieb er stehen). Das ist Noahs «3a».

## Selbst entschieden
- Die Auswahl der weiteren Uhren klappt unter der Reihe auf (kein neues Fenster), damit nichts abgeschnitten wird.
- Keine neue Seite: Absprung, Hilfetext und «Gut zu wissen» der Meditation bleiben; die Uhren stehen im Handbuch der Meditation nur als Satz (`docs/app-stand.md`).
- Selbsterklärend: die Reihe hat ein fünftes Feld «Mehr Uhren»; nichts liegt vor dem Inhalt.
- Atem-Uhr: 4 s ein, 6 s aus, ohne Zählen; bei «Bewegung reduzieren» steht der Kreis still.
- Die Tests der Sitzung bestätigen nun die Rückfrage beim frühen Beenden (kein Test gelockert).

## Entscheide
- 13.12.2026: siehe `docs/decisions/meditation-mehr-uhren.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Meditation › Sitzung starten › «Mehr Uhren» › Schnecke: sie kriecht zur Fahne.
2. «Zeit ausblenden»: keine Zeit, kein «nächster Klang»; Sitzung klein machen: die kleine Uhr sagt «läuft gerade».
3. «Beenden» nach einer Minute: die Rückfrage zeigt die Zeit; «Weitermachen» geht weiter; «Jetzt beenden» zeigt «1 von 20 Minuten.».
