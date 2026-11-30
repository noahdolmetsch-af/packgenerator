# Alle deine Haken seit Beginn

PR #<Nummer> · 30.11.2026 · Auftrag: Noah «1a 2a 3a 5a» (Thread «Alle alten Haken wiederherstellen»)

## Was ist neu
- Haken-Verlauf › Liste: unter dem Satz steht «Alle n Haken seit <Monat Jahr> zeigen». Ein Tipp holt alle Haken vor dem gewählten Zeitraum dazu, nach Monaten gegliedert und zugeklappt (zuerst 12 Monate, dann «Noch n Monate zeigen»). «Nur den gewählten Zeitraum zeigen» geht zurück. Die Wahl bleibt am Gerät.
- Ein Strava-Haken nennt das Aufnahmegerät («Strava · Garmin Edge 1040»), wo Strava es kennt. «Strava App» ist eine Quelle, kein Gerät, und bleibt weg.
- Alte Haken von Hand sagen weiter «Gerät unbekannt»: Das Gerät wurde vor dem Haken-Verlauf-Paket nicht mitgeschrieben und lässt sich nicht nachträglich herausfinden.

## Was fällt weg oder rutscht tiefer
- nichts. Der Zeitraum-Schalter und das Raster bleiben, wie sie sind.

## Selbst entschieden
- «Alles» ist kein fünfter Knopf im gemeinsamen Zeitraum-Schalter, sondern eine Zeile in der Liste: Der Schalter steuert auch Raster, Tagestotal, Wochenpensum und Gesundheit, und für 1700 Tage wären das 240 Spalten. Noahs Wunsch («alle Haken seit Beginn in der Liste») ist erfüllt.
- Die älteren Haken kommen nach Monaten statt nach Wochen: 240 Wochenzeilen wären zu lang.
- Die Geräte der Strava-Aktivitäten kommen aus der Zusammenfassung der Aktivitäten (`activitiesLite`), es werden keine Kurven gelesen.
- Aufgabe der Prüfung: Es ging kein Haken verloren (1077 Haken seit 29.04.2022, alle Backups seit 12.10. verglichen). Die Liste zeigte nur zu wenig.
- Fertig-Regel: Jump-off und «Gut zu wissen» bleiben, die Liste ist schon Teil von Auswerten › Woche; Leerzustand unverändert («Noch kein Haken in diesem Zeitraum»).

## Entscheide (eigene Datei `docs/decisions/haken-liste-alles.md`)
- 30.11.2026: «1a 2a 3a 5a», Verweis; der Text steht in der eigenen Datei

## Stand im Plan (roadmap.md / vorhaben.md)
- Haken-Verlauf (Paket vom 29.11.): Liste zeigt jetzt alles seit Beginn; sonst unverändert
