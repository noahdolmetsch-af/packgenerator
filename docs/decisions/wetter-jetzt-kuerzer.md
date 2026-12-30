# Wetter › Jetzt kürzer: eine Karte für die nächsten Stunden, «Heute» ohne Wiederholung

29.12.2026 · Noah «1-5a» (Thread «Wetter-Bereich mit impeccable testen»), Frage 1, Antwort a (nur a, nicht b oder c)

- Befund: Der Reiter «Jetzt» hatte 12 Karten (5584 px am Handy), «trocken» stand viermal (Kurzantwort, Karte «Heute», «Regen in den nächsten 3 Stunden», Stundenmodelle).
- Entscheid 1a: «Regen in den nächsten 3 Stunden» (`Regen3h.svelte`) und «Die nächsten Stunden» (`NextHours.svelte`) sind EINE Karte «Die nächsten Stunden» (beide Teile mit neuem Prop `bare`, Unterüberschriften «Regen in den nächsten 3 Stunden» und «Wettermodelle nebeneinander»; die Daten-Marken `data-wx-r3` und `data-wx-hours` bleiben). Die Karte «Heute» wiederholt Temperatur und Regen der Kurzantwort nicht mehr (nur Wind, Warnungen, Hinweise, Links).
- Folge für den Test: `tests/e2e/wetter-aufraeumen.spec.js` prüfte «Regen ab 11:00» in der Zeile der Karte «Heute». Das ist jetzt gewollt weg; die Kurzantwort (`data-wx-answer`) wird im selben Test weiter geprüft, und die Karte «Heute» darf den Satz nicht mehr enthalten.
- Nicht gebaut (Noah wählte nur a): b und c der Frage.
