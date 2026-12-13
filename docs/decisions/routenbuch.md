# Routenbuch im Rennen

12.12.2026 · Auftrag: Noah «jetzt in die App. zeig mir bilder, wie es aussehen könnte» (Thread «Routenbuch für das Hope1000 erstellen»), Freigabe der Bilder per Karte: «Ja, aber ohne Biwak» (12.12.2026 21:12).

- Neuer Reiter **«Routenbuch»** in jedem Rennen (nach «Strecke»). Er liest die **gemeinsame Orte-Liste** des Rennens (`race-poi:<id>`, `orte/strecke.js`), die auch «Strecke», die Live-Karte und der Verpflegungsplan nutzen; es wird nichts neu gespeichert und nichts doppelt gebaut.
- Das Routenbuch ist **aus der GPX-Strecke des Rennens gerechnet** (die Orte kommen von OpenStreetMap, wie bei «Strecke»); Noahs Strecke, Hotel-Telefonlisten und das Hope1000-Buch stehen **nicht** im öffentlichen Repo.
- Paket 1 ohne Biwak (Noah: «ohne Biwak»): Stand, «Wo bin ich?», «Zu müde? Komfort-Hotels», «Versorgung auf einen Blick». Spätere Pakete (nicht beschlossen, nur gedacht): Anrufliste, Garmin-Wegpunkte, Drucken, Karte im Rennmodus, 22. Punkt in der Rennplanung.
- Komfort-Stufen: Luxus-Verdacht (4 oder 5 Sterne, oder Spa-Hinweis ohne tiefe Sterne), Komfort (3 Sterne oder eigene Webseite), einfacher (Gasthaus, Motel, Hotel ohne Angaben). Nur ein Hinweis aus OpenStreetMap, kein Urteil.
- Abgestimmt mit dem Thread «Rennplanung pro Rennen»: `parts.js`, `RaceDetail.svelte` und `AlongRoute.svelte` ändern dort gerade nur wenig; `Planung.svelte` und `planung-lib.js` bleiben in diesem Paket unberührt.
