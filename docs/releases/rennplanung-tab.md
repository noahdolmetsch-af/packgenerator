# Die Rennplanung auf einer Seite

PR (Nummer folgt) · 05.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5b» (Thread «Rennen»)

## Was ist neu
- Jedes Rennen hat einen neuen ersten Reiter «Planung» (`src/lib/race/Planung.svelte`, Logik `planung-lib.js`). Er zeigt die 21 Punkte aus Noahs Notiz («303, Hope, Hellenic») in vier Gruppen: Entscheiden, Velo, Ausrüstung, Training und Test.
- Jeder Punkt hat einen Stand (offen, angefangen, erledigt, Warnung) und führt zu dem Teil, in dem man ihn erledigt. Der Stand kommt aus dem, was das Rennen schon weiss: Velo, Route, Anmeldung, Schlafweg, Nachschub-Lücken, gepackte Dinge, Velo-Service, gewogenes Zielgepäck. Was noch keine Heimat hat, hakt Noah selbst ab (`stored.planung.ticks`, im Rennen gespeichert, also in Backup und Sync).
- Oben die Zahl «3 von 21», ein Balken je Gruppe und «Als Nächstes».

## Was fällt weg oder rutscht tiefer
- nichts. Das Rennen öffnet weiter auf «Plan»; der neue Reiter steht nur davor.

## Selbst entschieden
- Kein neuer Eintrag in `features.js`: «Planung» ist ein Reiter der bestehenden Funktion «Rennen planen» (Zeile in `docs/app-stand.md` ergänzt).
- Nichts doppelt: Die Punkte lesen vorhandene Daten und verlinken. Flaschen, Halterungen und Hygiene bekommen erst in Schritt 2 eigene Listen; bis dahin hakt man sie von Hand ab.
- Das Rennen öffnet weiter auf «Plan», damit keine Adresse und kein Test bricht.

## Entscheide (eigene Datei `docs/decisions/rennplanung.md`)
- 05.12.2026: Noah «1a 2a 3a 4a 5b» (Form, Spot, Reihenfolge, Übernehmen, benannte Stände)

## Stand im Plan (roadmap.md / vorhaben.md)
- Rennplanung: Schritt 1 von 6 (Gerüst); Schritte 2 bis 6 folgen (Listen, Lichter-Rechnung, Erinnerungen, Übernehmen, benannte Stände).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rennen › ein Rennen öffnen: erster Reiter «Planung», Zahl oben.
2. Kreis eines Punkts antippen: erledigt; nochmal: Haken weg.
3. Zeile antippen: führt zum passenden Teil.
