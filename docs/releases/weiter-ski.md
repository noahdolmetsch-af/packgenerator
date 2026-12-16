# Sackgassen-Wächter wartet aufs Laden; Rucksack-Check, Start-Check und Meine Aktivitäten enden mit «Weiter zu»

PR 2356 · 13.12.2026 · Auftrag: Reparatur mit Vorrang (Sackgassen-Wächter aus PR 2354, auf main am Handy mal rot, mal grün; Hinweis aus dem Thread «Bereich Auswerten verbessern», Wackel-Thread). Kein Test wird gelockert, kein festes Warten, keine Altliste ergänzt.

## Was ist neu
- `tests/e2e/sackgassen-waechter.spec.js`: Der Wächter schaute auf das Ende der Seite, sobald sie «nicht mehr leer» war. `#/ski/check` und `#/ski/start` sind während des Ladens noch kurz (dann zählt der Zurück-Link oben als nächster Schritt), und nach dem Laden lang (dann steht der Link nicht mehr am Ende): Je nach Tempo war der Lauf grün oder rot (lokal 1 von 4 rot; nach dem Laden 3 von 3 rot). Der Wächter wartet jetzt auf den Zustand «die Höhe des Inhalts steht zehn Bilder lang still» und misst erst dann. Das kann auch weitere Seiten zeigen, die bisher nur durch die zu frühe Messung grün waren: dann bekommen sie «Weiter zu» (nicht die Altliste).
- `src/lib/nav/weiter.js`: `#/ski/check` führt weiter zu «Touren», `#/ski/start` zu «Skitouren» und «Touren». Ein zweiter Name auf dem Rucksack-Check stünde sonst als «Hängt zusammen mit» über dem Titel (Kopf-Wächter Höhe, lokal «Titel bei 206 px»); Touren steht schon im Pfad, so bleibt die Zeile am Ende. Die Zeile steht unter dem Inhalt, nie darüber.
- `#/flow/sports` (Meine Aktivitäten) endet mit «Weiter zu» «Sportjahr» und «Training» (der Wächter meldete die Seite auf `main` am 13.12. ebenfalls als Sackgasse, Hinweis vom Bestwerte-Thread); sie stand bisher in der Liste «Hubs ohne Zeile» von `tests/weiter.test.js`, jetzt nicht mehr.
- `src/lib/know/tipps.js`: Durch die neue Zeile ist `#/ski/start` jetzt höchstens drei Tipps von Heute entfernt; der Wächter «jede Funktion höchstens 3 Tipps» (tippzahl) verlangte deshalb, die Adresse aus der Altliste `TAP_GAPS` zu streichen (die Liste wird nur kürzer). Gestrichen.
- `tests/weiter.test.js` prüft die drei Zeilen; `src/lib/news/weiter-ski.js` sagt es in «Was ist neu».

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die zwei Seiten sind echte Sackgassen (nach dem Laden bleibt nur der Link oben), also bekommen sie den Weg weiter, statt in `tests/sackgassen-basis.json` zu wandern (die Liste wird nur kürzer).
- Namen aus `docs/namen.md` unverändert («Weiter zu», «Start-Check», «Skitouren»); keine neue Bezeichnung.
- Selbsterklärend-Prüfung: nichts über dem Inhalt, nichts schlechter; am Ende der Seite steht jetzt, wohin es weitergeht.
- Bilder vor dem Merge: Handy 390, Ende von `#/ski/check` und `#/ski/start` (nötig, weil sichtbar).

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge, am Handy)
1. Skitouren › Rucksack-Check, ans Ende scrollen: «Weiter zu» nennt Touren.
2. Start-Check, ans Ende scrollen: «Weiter zu» nennt Skitouren und Touren.
