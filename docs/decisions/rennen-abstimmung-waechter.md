# Wächter: die Rennen-Reiter stimmen überein

17.12.2026 · Noah 14.12.2026 21:38 («1-5a», Rennen-Seiten aufeinander abstimmen), Paket 4 von 4.

- Der Test `tests/e2e/rennen-abstimmung-waechter.spec.js` stellt im Muster-Rennen den Starttag und die Tage um eine Woche weiter und liest dann alle zehn Reiter eines Rennens: Der Kopf «startet in N Tagen» muss auf jedem Reiter um genau 7 Tage wachsen und überall dieselbe Zahl nennen; Plan, Strategie und «Entlang der Strecke» nennen den neuen ersten Tag und nicht mehr den alten.
- Ein neuer Reiter, der das Startdatum selbst rechnet statt von der einen Quelle (dem Ausflug, `trip.startDate`) zu lesen, fällt hier auf. Neue Reiter kommen in `PARTS` (`src/lib/race/parts.js`) und werden vom Test automatisch einbezogen, wenn sie in `PARTS` der Spec stehen; `WITH_DATES` führt die Reiter, die Daten nennen.
- Kein App-Code geändert, keine Daten.
