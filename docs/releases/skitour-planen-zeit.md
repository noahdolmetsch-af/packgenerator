# Tour planen in der Reihenfolge des Tages

Auftrag: Noah 19.12.2026 «1-5a» im Thread «Skitour planen bis Abfahrt vereinfachen», hier Frage 5a: «Tour planen» nach Zeitpunkt und «Zeiten einsetzen» vom Zug rückwärts; die Umkehrzeit bleibt Noahs Eingabe. Bilder vorher/nachher (Handy 390, Laptop 1440×800, Computer 1440×900, Kopie von Noahs Backup): `/mnt/project-files/online-bilder/skitour-weg-2026-12-19/paket-c/`.

## Was ist neu
- «Tour planen» (`#/ski/plan/<id>`) hat drei Teile: **Jetzt** (Dein Morgen, Zug zum Start und zurück, Der Plan in Zahlen, Steilheit, Bulletin und Route, Karte offline, Verhältnisse, Temperaturen nach Höhe), **Am Vorabend (ab 17 Uhr)** (Lawinengefahr, Lawinenprobleme, Vor der Tour) und **Am Parkplatz** (eine Zeile zum Start-Check).
- «Dein Morgen» (`src/lib/ski/SkiMorgen.svelte`) hat den Knopf **Zeiten einsetzen**. Die Rechnung steht in `src/lib/ski/zeiten.js` (`timesFrom`, `chosenTrain`, `eveningOpen`).

## Was fällt weg oder rutscht tiefer
- Die Gefahrenstufe steht nicht mehr zuoberst, sondern im Teil «Am Vorabend»; vor dem Vorabend ist dieser Teil eine zugeklappte Zeile.
- Der Satz «Nur was dir hilft. Umkehrzeit und letzter Zug sind dieselben wie im Start-Check.» ist ersetzt durch «Aus deinem Zug und dem Richtwert des Aufstiegs. Alles bleibt änderbar; die Umkehrzeit ist deine Eingabe.»

## Selbst entschieden
- Siehe `docs/decisions/skitour-planen-zeit.md` (Regeln der Rechnung, wann «Am Vorabend» offen ist).
- Selbsterklärend, nicht überladen, nichts schlechter: Die Seite beginnt mit dem, was man Tage vorher tun kann; der Bulletin-Teil kommt, wenn es das Bulletin gibt. Alle Felder bleiben, nur die Reihenfolge ändert sich, dazu ein Knopf und eine Zeile.

## Entscheide
- `docs/decisions/skitour-planen-zeit.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert. Es folgt 4a (Tourtag oben auf Heute).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. «Tour planen» einer Skitour in ein paar Tagen öffnen: Oben steht «Jetzt» mit «Dein Morgen»; «Am Vorabend» ist eine zugeklappte Zeile.
2. Unter «Der Plan in Zahlen» die Zeit des Aufstiegs eintragen, dann «Zeiten einsetzen» tippen: Die Zeiten stehen da, die Umkehrzeit bleibt leer.
3. In der Meldung «Rückgängig» tippen: Die Zeiten sind wieder weg.
