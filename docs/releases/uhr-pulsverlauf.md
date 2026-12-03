# Fitbit-Einheiten mit Pulsverlauf

Auftrag: Noah «a» (Thread «Fitbit-Einheiten mit Pulsverlauf zeigen»), 01.12.2026, nach «ich war heute im gym. wo sehe ich detaillierte angaben zur einheit inkl. puls über die zeit».

## Was ist neu
- Training › Aktivitäten zeigt jetzt auch Einheiten, die nur die Fitbit-Uhr kennt (nicht bei Strava, kein einfacher Spaziergang, nichts mit «Nicht zählen» ausgeschlossen). Die Zeile trägt «Von deiner Fitbit-Uhr».
- Eine eigene Seite pro Einheit (`#/flow/training/w/…`): Dauer, Strecke und Höhenmeter (falls die Uhr sie kennt), Kalorien, mittlerer und höchster Puls, Aktivzonenminuten, Schritte, die Zeit in den fünf Pulszonen (die eigenen Zonen der App) und der Puls über die Zeit mit den Zonenlinien.
- Der Server (`api/google`, Schritt `hr-curve`) holt für das Zeitfenster der Einheit die rohen Pulswerte aus Google Health und rechnet sie auf höchstens 150 Punkte herunter. Er speichert nichts. Die App behält die Kurve auf dem Gerät (nur lokal, nicht im Backup), holt sie pro Einheit einmal und zeigt sie danach auch ohne Netz.
- Dieselbe Einheit bei Strava und Fitbit bleibt eine Zeile; die Fitbit-Seite verlinkt dann die Strava-Seite.
- In Training › Analysen › Belastung führt die Zeile «von der Uhr» jetzt auf diese Seite.
- Der Puls-Verlauf und die Zonenbalken sind nun je ein gemeinsamer Baustein (`HrCurve`, `ZoneRows`) für die Seite einer Strava-Aktivität und der Uhr.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Neue Seite statt Umbau der Strava-Seite: die Uhr hat keine Runden, Splits oder Leistung; die gemeinsamen Bausteine sind herausgelöst, nichts doppelt.
- Die Zonen kommen aus den Pulswerten und den eigenen Zonen der App (gleich wie bei Strava), nicht aus Fitbits vier Zonen; so sind beide Seiten vergleichbar.
- Ohne Strava-Schlüssel auf dem Gerät (er beweist dem Server, dass es Noahs Gerät ist) holt die Seite die Kurve nicht und sagt es.
- Fertig-Regel: Absprung steht in der Liste und in der Belastungs-Karte; ein neuer `features.js`-Eintrag und «Gut zu wissen» fehlen bewusst, weil es keine neue Funktion mit eigener Seite im Katalog ist, sondern die Fortsetzung von «Leistungsanalysen» (Zeile in `docs/app-stand.md` angepasst).

## Entscheide (eigene Datei `docs/decisions/uhr-pulsverlauf.md`)
- 01.12.2026: Fitbit-Einheiten direkt holen, mit Pulsverlauf (Noah «a»), nur Beobachtung.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Training › Aktivitäten: das Gym-Training von heute steht mit «Von deiner Fitbit-Uhr» in der Liste.
2. Tippen: Zahlen, Zonen und der Puls über die Zeit stehen da.
3. Ohne Netz noch einmal öffnen: die Kurve ist noch da.
