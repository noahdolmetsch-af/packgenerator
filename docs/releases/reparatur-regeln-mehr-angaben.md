# Reparatur: Test «Tipp auf ein Teil öffnet es» findet «Für Wetter und Fahrzeit» wieder

Auftrag: main war im Handy-Test rot (Thread «Höhenprofil und Karte gemeinsam bewegen», 20.12.2026), Noah 20.12.2026 21:45 «Ich möchte dass dies priorisiert wird».

## Was ist neu
- Nur ein Test: `tests/e2e/regeln-der-app.spec.js` «C b» öffnet im Teil-Fenster zuerst «Mehr Angaben», bevor er «Für Wetter und Fahrzeit» antippt. Seit «Teil-Fenster: das Wichtige zuerst» steht diese Zeile dort.

## Was fällt weg oder rutscht tiefer
- nichts. Die App bleibt gleich.

## Selbst entschieden
- Dieselbe Zeile wie im offenen Material-PR (Schritt 3), damit es dort keinen Konflikt gibt; als eigener kleiner PR vorgezogen, weil der rote Test alle anderen PRs aufhält.
- Der Test prüft weiterhin dasselbe (Tipp öffnet das Teil zum Ändern), nur der Weg zur Zeile ist neu: nicht gelockert.

## Entscheide (eigene Datei)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Nichts zu testen in der App: die Prüfung «e2e (phone)» der offenen PRs wird wieder grün.
