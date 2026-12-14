# Das Routenbuch baut sich selbst

Auftrag: Noah 14.12.2026 18:48 «wie können wir das für zukünftige Rennen standardisiert automatisiert machen … auch Hellenic Mountain Race und alle», Karte «Jetzt bauen, Stufen 1+2» (18:49), Reihenfolge «ok so» (19:01). Thread «Routenbuch für das Hope1000 erstellen».

## Was ist neu
- Knopf **«Routenbuch bauen»** im Reiter «Routenbuch» jedes Rennens mit Strecke (`src/lib/race/book/BookBuild.svelte`). Kein Datei-Laden mehr nötig.
- **Stufe 1** (`src/lib/routenbuch/auto.js`): Höhenlinie alle 100 m, Anstiege, Linie der Strecke fürs Licht, Zeitplan, alles nur aus der Strecke des Rennens.
- **Stufe 2** (`src/lib/routenbuch/autofetch.js`): die Orte aus OpenStreetMap in Abschnitten von 40 km (drei Server, falls einer ausgelastet ist), nach jedem Abschnitt in der gemeinsamen Ortsliste `race-poi:<id>` gehalten und das Buch neu gebaut; Halt und «Den Rest laden» machen dort weiter, wo es aufhörte. Der Lauf lebt in `autorun.svelte.js`, er geht also weiter, wenn man den Reiter wechselt.
- «Wo bin ich?» sagt, solange nicht alle Abschnitte da sind, «Die Orte sind noch nicht alle geladen»; «Info» zeigt Fortschritt, «Den Rest laden» und «Orte neu laden».
- Öffnungszeiten aus OSM werden in die Zeitfenster des Buchs übersetzt (Mo–Fr früh/Mittag/Abend, Sa, So), Hotels bekommen aus Sternen und Spa die Komfortstufe.

## Was fällt weg oder rutscht tiefer
- Nichts. Die Buchdatei (Hope1000) bleibt möglich: «Eine fertige Buchdatei» steht jetzt unter dem neuen Knopf.

## Selbst entschieden
- Keine neue Datenhaltung: das Buch liegt im selben Gerätedatensatz wie die Buchdatei (`meta` › `routenbuch-daten:<id>`), nicht in Sicherung und Abgleich; die Orte in `race-poi:<id>` wie bisher. Kein Schema-Wechsel, kein `api/`.
- Netz nur auf Tipp, kostenlos (freie OSM-Server, ein Abschnitt nach dem anderen).
- Schlechter als die Hope1000-Datei: Öffnungszeiten lückenhaft (OSM), keine Anruf-Liste, keine Lücken-Füller, keine Schweizer Sperrzonen. Die Datei kann das Auto-Buch jederzeit ersetzen.
- Prüfregel (Block 1): erklärt sich selbst (ein Knopf, ein Satz), nichts überladen, bestehende Seiten unverändert.

## Entscheide (eigene Datei `docs/decisions/routenbuch-selbst-bauen.md`)
- 14.12.2026: Noah «jetzt bauen», Reihenfolge Buch zuerst, dann Planungspunkt «Strecke laden» und «Strecke geändert, Buch neu bauen?».

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rennen mit Strecke öffnen, Reiter «Routenbuch», «Routenbuch bauen»: das Buch erscheint sofort, unter «Info» läuft der Fortschritt.
2. Nach dem Ende «Wo bin ich?»: Essen, Wasser, Betten; Seite neu laden: alles bleibt.
