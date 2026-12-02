# Heute zeigt «Jetzt dran» vollständig (Reparatur nach PR 1985)

PR #1994 · 01.12.2026 · Auftrag: Koordination 01.12.2026 20:09 und 20:22 (Wackel-Thread: `jetzt-dran-ruhig` auf main 3 von 3 rot, vor PR 1985 3 von 3 grün); Thread «App doppelt so schnell machen»

## Was ist neu
- **Nichts Sichtbares geändert, nur die Reihenfolge, in der die Hinweise erscheinen.** PR 1985 liess `ready` in `Home.svelte` früher melden, weil alle Speicher gleichzeitig starten. Drei Speicher, aus denen die ruhigen Hinweise unter «Jetzt dran» gebaut werden (Taschen `bagsQ`, Lernhinweise `learnQ`, Pflege-Protokoll `mainLogQ`), gehörten nicht zu `ready` und lasen weich mit `?? []`. Heute zeigte also erst «Jetzt dran» mit einem Teil der Hinweisen, die übrigen kamen einzeln nach. Der Test `jetzt-dran-ruhig` zählte beim Auftauchen (1) und fand danach 4.
- Neu gehören diese drei Speicher zu `ready`: sie starten gleichzeitig mit den anderen (kein Wasserfall) und «Jetzt dran» steht vollständig da. Kein Test wurde angepasst oder gelockert. Geprüft: `jetzt-dran-ruhig` und `jetzt-dran-zeilen` grün auf Handy und Computer, alle fünf Teile von «e2e (phone)» grün auf dem Kopf der Reparatur.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Der andere rote Test `favoriten-heute` ist schon vor PR 1985 rot gewesen (anderer Grund); den übernimmt der Wackel-Thread.
- Keine Bilder (nichts Sichtbares: dieselbe Liste, nur nicht mehr wachsend).

## Entscheide (eigene Datei `docs/decisions/heute-jetzt-dran-vollstaendig.md`)
- 01.12.2026: jeder Speicher, aus dem eine Zeile von Heute beim ersten Bild gebaut wird, gehört zu `ready`, nicht als weicher `?? []`-Wert nachgereicht.

## Stand im Plan (roadmap.md / vorhaben.md)
- Tempo bleibt wie in der Release-Datei «tempo-start-lesen»; das stückweise Anzeigen von Heute muss diese Regel für jeden Baustein beachten (Platz reservieren, Zustand vollständig).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. App ganz schliessen und neu öffnen: «Jetzt dran» und «Gut zu wissen · N» stehen zusammen da, die Liste wächst danach nicht.
2. «Gut zu wissen» öffnen: so viele Hinweise, wie die Zeile sagt.
