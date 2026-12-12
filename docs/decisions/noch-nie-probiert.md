# «Noch nie probiert» statt «Heute entdecken»

05.12.2026 18:39 · Auftrag und Antwort: Noah «1-5a, 4b» (Idee «kachel auf heute mit ungenutzten funktionen», Knopf «Andere»).

- Keine zweite Kachel: die bestehende Zeile «Heute entdecken» (`IdeenZeile.svelte`, `ideen.js`, `discover.js`) wird die Kachel «Noch nie probiert» («Jede Sache nur einmal»).
- Die Kachel zeigt nur Funktionen, die du noch nie geöffnet hast (Quelle `FEATURES`, genutzt = `usedOf`); Stern, Rückblick, Gelerntes und Neuheiten wandern in «Mehr Ideen».
- Auswahl aus der ganzen App, der Moment zuerst (`unusedList`); die Position auf Heute bleibt, die Reihenfolge gehört dem Design-Thread.
- «Andere» zeigt sofort die nächste Funktion und merkt sich nichts.
- Es werden keine Daten geändert; die gespeicherten Einstellungen `home.discover` und `home.ideas` bleiben wie sie sind.
- Der erste lokale Bau (Commit ef33d28fa) ging verloren und wurde am 10.12.2026 neu gebaut.
