# Jede zugeklappte Zeile hat einen Pfeil

PR folgt · 07.12.2026 · Auftrag: better-interface-Fund B-01 (Probelauf 07.12.2026), Noah «Freigeben» (Thread «App aus einem Guss umsetzen»)

## Was ist neu
- **Eine Zeile für alles Zugeklappte:** der neue Baustein `KlappZeile` (`src/lib/ui/KlappZeile.svelte`) ist die bestehende Zeile mit Pfeil (`lrow` mit `ChevronRight`, wie «Gut zu wissen» auf Heute). Der Pfeil steht rechts und dreht sich beim Öffnen. Die Zeile ist so hoch wie eine Tippfläche.
- **Überall eingesetzt, wo der Pfeil fehlte:** 111 Zeilen in 78 Dateien, zum Beispiel «Kommt später, wenn es passt» (Baustein `ErscheintWenn`, auf Packen, Touren, Training, Velos), «Passt hier», «Filter» (Woche), «Warum? Wie gerechnet» (Auswerten › Fragen), «Was zählt wofür?» (Aktiv), «So funktionieren Meilensteine», die Fragen unter Velos › Pflege, «Ozon und Pollen». Gemessen am Handy ohne Daten: 97 Zeilen ohne Pfeil auf 23 Adressen, danach 0.
- **Neuer Wächter** `tests/e2e/klappzeilen-waechter.spec.js`: öffnet jede Adresse der App-Karte auf Handy und Computer und wird rot, wenn eine zugeklappte Zeile weder Pfeil noch Symbol noch Marke des Browsers hat. Die Liste `KLAPP_OFFEN` ist leer und darf nur kürzer werden.

- **Eine Zeile in «Was ist neu» repariert** (Werkstattbesuch im Velo-Countdown, `service-werkstattbesuch.js`): sie versprach ein Leuchten auf der Liste der Rennen, das Element steht aber erst auf der Seite eines Rennens. Weil dieser PR viele Dateien berührt, prüft die Ausprobier-Prüfung die 200 neuesten Zeilen und fand die Lücke. Wie bei PR 2292 sagt die Zeile jetzt mit `where:`, wo man sie findet; kein Test gelockert.

## Was fällt weg oder rutscht tiefer
- Die einzelnen Schrift-Eigenheiten dieser Zeilen (fett, klein, grau je nach Seite) fallen weg: alle sind jetzt gleich (mittel, Schrift der Umgebung). Die Zählzahlen («· 4») stehen hinter dem Text.
- Tote Stil-Regeln für `summary` in den umgebauten Dateien sind entfernt.

## Selbst entschieden
- Der Pfeil kommt nicht über eine Regel für alle `summary` der App (das hätte die vorhandenen Pfeile verdoppelt), sondern über den einen Baustein; Zeilen mit eigenem Symbol, Knöpfe in Zeilenform (`.btn`) und reine Symbole mit Namen blieben unverändert.
- Der Text steht ohne Einzug am selben Rand wie vorher (kein Seitenrand der Zeile `lrow`), damit die Zeilen in Karten nicht springen.
- Selbsterklärend-Prüfung: die App erklärt sich besser (man sieht, was aufklappt), nichts ist überladen, nichts ist schlechter.

## Entscheide (eigene Datei `docs/decisions/klappzeilen-pfeil.md`)
- 07.12.2026: Noah «Freigeben» auf der better-interface-Karte: überall die bestehende Zeile mit Pfeil.

## Stand im Plan (roadmap.md / vorhaben.md)
- «App aus einem Guss»: Baustein «zugeklappte Zeile» ergänzt; Paket 4 «Computer-Breite» bleibt offen.

## Prüfschritte (nach dem Merge, am Handy)
1. Velos › Pflege › Fragen: jede Frage hat rechts einen Pfeil; ein Tipp öffnet die Antwort, der Pfeil dreht sich.
2. Training › Meilensteine: «So funktionieren Meilensteine» hat denselben Pfeil wie «Gut zu wissen» auf Heute.
3. Packen (unten): «Kommt später, wenn es passt · N» hat einen Pfeil.
