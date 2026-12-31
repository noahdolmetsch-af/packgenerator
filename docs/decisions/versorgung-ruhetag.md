# Sonntag und Feiertag auf der Tour

31.12.2026 · Auftrag: Noah «6d» (29.12.2026; «fortfahren mit teil 4-6» am 31.12.2026; Thread «Verpflegung entlang der Rennstrecke zeigen»; Vorgeschichte in `docs/decisions/versorgung-tour-karte.md`)

- Noah «6d»: Sonntag/Feiertag-Hinweis (aus der bestehenden Länder-Info im Rennen-Bereich) und ein Verpflegungsplan mit mehr Reserve an solchen Tagen.
- Eine Rechnung: `src/lib/orte/versorgung-ruhetag.js` (`restDaysOf`, `reserveOf`, `RESERVE` = 25 %); der Text des Hinweises ist die Zeile `sunday` aus `COUNTRIES` (`race/race.js`), nicht neu geschrieben.
- Land = Land des Startpunkts der Strecke (`countriesOf`). Feiertage landesweit für CH, LI, DE, AT, FR, IT (Ostern nach Gauss), sonst nur Sonntag.
- Der Plan selbst (Abschnitte, Stopps, Erinnerungen) bleibt unverändert; die Reserve ist eine Zeile unter den Summen, damit `fuelStops` und andere Leser nicht abweichen.
- Selbst entschieden: 25 % als Reserve (Annahme, änderbar an einer Stelle).
- Verworfen: die Reserve in die Abschnittszahlen einzurechnen (sie würden dann nicht mehr zu «Wasser je Stunde» passen); regionale Feiertage (zu viele, zu unsicher).
