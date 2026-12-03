# Fitbit-Einheiten mit Pulsverlauf

01.12.2026 · Auftrag: Noah «a» auf «Soll ich einbauen lassen, dass die App Fitbit-Einheiten direkt holt, mit Dauer, Kalorien und Pulsverlauf?» (Thread «Fitbit-Einheiten mit Pulsverlauf zeigen»)

- Eine Einheit, die nur die Fitbit-Uhr aufgezeichnet hat (zum Beispiel Gym), bekommt eine eigene Seite `#/flow/training/w/<Tag|Start|Typ>` und eine Zeile in Training › Aktivitäten: umgesetzt. Verworfen: der Umweg über Strava (Noah «b» war nicht seine Wahl).
- Der Pulsverlauf kommt aus den rohen Pulswerten von Google Health (Datentyp `heart-rate`), nur für das Zeitfenster der Einheit, mit dem Zugang, den die App schon hat (kein neuer Zugang, nichts kostet Geld). Der Server hält nichts davon; er rechnet auf höchstens 150 Punkte herunter und die App behält die Kurve auf dem Gerät (`db.meta`, nie im Backup, nie im Abgleich), die letzten 60.
- Dieselbe Einheit zweimal (Strava und Fitbit) bleibt eine Zeile: es gilt die bestehende Regel `dieselbe.js` (Garmin über Strava gewinnt). Die Fitbit-Seite zeigt dann einen Link zur Strava-Seite.
- Nicht umgesetzt: die genaue Strecke (TCX-Export) und der Standort, weil dafür ein weiteres Recht von Google nötig wäre. Auch kein Bewerten: Beobachtung, wie überall bei Gesundheitsdaten.
