# Eine Pulsquelle pro Training

Auftrag: Noah 08.12.2026 («Eine Quelle pro Training jetzt», «a» für die graue Linie). Thread «Fitbit-Einheiten mit Puls».

## Was ist neu
- Pro Training gilt genau eine Pulsquelle (`src/lib/flow/pulsquelle.js`, Texte `pulsquelletext.js`): Strava mit Brustgurt am Edge, sonst die Uhr; unbrauchbare Werte (Lücken, flache Linie, viel zu hoch) lassen die Quelle wechseln. Die Seite der Strava-Aktivität, die Seite der Uhr-Einheit und die Karte «Letzte Aktivität» auf Heute folgen derselben Regel.
- Unter der Pulskurve eine kleine Zeile «Puls: Brustgurt» / «Puls: Fitbit» (mit Grund beim Wechsel).
- Die graue Linie «Letztes Mal» ist zuerst aus; der Knopf «Mit letztem Mal vergleichen» zeigt sie. Die Kurve des letzten Mals wird erst beim ersten Tipp geholt.

- **Eine Zonen-Tabelle** (Noah 08.12.2026 «A», «Puls 1a 2a 3a»): Z1–Z5 mit Minuten und Prozent pro Zone (Prozente ergeben 100), Zone 2 «Grundlage» mit Akzent, darunter «Locker (Z1–Z2) · Tempo (Z3) · Hart (Z4–Z5)». Eine Rechenstelle `src/lib/flow/pulszahlen.js`, Texte `pulszahlentext.js`. Unterschrift «Deine Zonen». Der Block «Zeit in den Zonen deiner Uhr» ist weg. Der Hinweis «Zone im Diagramm zeigen» ist weg (ein Tipp auf die Zeile färbt die Zone, die Zeile ist hervorgehoben).
- **Max und Zone 2 überall:** Heute-Karte, Aktivitäten-Liste (Zeile unter dem Balken, «Max 157 · Z2 18 Min (62 %)»), Kachel «Zone 2» statt «Distanz» bei Einheiten ohne Strecke (Spinning, Laufband, Gym).
- **Aktivitäten-Liste:** die Spalte «Zeit in Pulszonen» und «Ø Puls» füllen sich auch bei Uhr-Einheiten und bei Strava-Fahrten ohne Puls (Puls der Uhr, eine Quelle, `src/lib/flow/listpuls.js`; die neuesten 12 fehlenden Kurven werden einmal geholt und gemerkt).
- **Pulsskala:** die Zahlen an den Übergängen zwischen den Zonen stehen an der Skala des Diagramms (ohne Zonenname).

## Was fällt weg oder rutscht tiefer
- Die graue Linie und «· Letztes Mal 129» im Wertezeilchen stehen nicht mehr von Anfang an da; die kleine Zeile «Puls von der Uhr» wird zu «Puls: Fitbit».

## Selbst entschieden
- Selbsterklärend / nicht überladen / nicht schlechter: eine kleine Zeile unter der Kurve, ein kleiner Knopf; keine neue Karte.
- Obergrenze für «unmöglich»: Beginn Zone 5 plus 15 (ohne Zonen 190); ein einzelner Ausreisser genügt nicht (mindestens 3 % der Punkte).

## Entscheide
- `docs/decisions/pulsquelle.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert. Es folgen: Zonen nach Maximalpuls 179, Höchstpuls und Zone 2 überall, Erholung als Trend, Pulsanstieg, ruhiger Hinweis «Mit Brustgurt?».

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Fahrt vom Edge öffnen: unter der Kurve «Puls: Brustgurt».
2. Ein Training der Uhr öffnen: keine graue Linie; «Mit letztem Mal vergleichen» zeigt sie.
