# Heute rechnet beim Start weniger (Datums- und Zeitrechnungen sparen)

PR #1878 · 29.11.2026 · Auftrag: Noah «a» 29.11.2026 16:32 (Thread «App doppelt so schnell machen», Ziel «schneller, so schnell als möglich», Paket 2)

## Was ist neu
- **Nichts Sichtbares geändert, nur das Rechnen beim Start.** Das Profil des Starts mit Noahs Daten (Handy 390 × 4 gebremst) zeigte: Wochen, Ziele, Ringe und Meilensteine addieren und zählen Tage tausendfach, und jedes Mal baute der alte Code ein Datum und einen Text daraus. Neu merkt sich `src/lib/daymath.js` jede Antwort (Tag → Tageszahl, Tageszahl → Text); `addDays`, `daysBetween` (flow.js), `shiftDay` (training.js) und der Wochentag in flowms.js nutzen sie, mit denselben Ergebnissen.
- Das Zeitformat für Europe/Zurich wurde bisher für jedes Training der Uhr, jede Fahrt im Kilometerbuch und jeden Eintrag im See neu gebaut (`zurichAt`, `zurichDay`, `localDayOf`); jetzt wird es einmal gebaut.
- **Gemessen** (Noahs Backup, privat; Handy 390 × 4; CPU-Profil der ersten 28 s; Referenz-Bau von main im selben Lauf, je 2 Läufe): Arbeit des Hauptthreads 15.8 / 20.3 s → 14.1 / 14.3 s. flow.js 600–690 → 280–355 ms, weekreview.js 560–570 → 190–210 ms, flowms.js 230–470 → 120–210 ms, training.js 140–160 ms → nicht mehr unter den grössten. Die Datenbank bleibt mit etwa 3.3 s der grösste Posten (Paket 3).
- **Einordnung (Wiederholung nach dem Merge, live gegen Referenz-Bau, je 3 Starts):** die Blockierzeit der ersten 10 s ist gleich (2.9–3.9 s in beiden), der Gewinn liegt in der Gesamtarbeit der ersten 28 s und ist mit etwa 5 bis 10 % bescheiden, ein Ausreisser der Referenz (20.3 s) eingerechnet grösser. Spürbar schneller wird «Heute» damit nicht, es ist ein Baustein.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Der Speicher der Tageszahlen wird bei 20'000 Einträgen geleert (nur ein Schutz; es gibt etwa 800 verschiedene Tage im Gebrauch).
- `Heute.svelte` und die Kacheln wurden nicht angefasst (Umbau durch den Thread «Heute in Bausteine aufteilen»); nur Rechen-Dateien.
- Keine neue Funktion, daher keine Fertig-Regel-Teile; keine Bilder (nichts Sichtbares).

## Entscheide (eigene Datei `docs/decisions/rechnen-schneller.md`)
- 29.11.2026: Tagesrechnungen über `daymath.js`; ein Zeitformat wird nie in einer Funktion neu gebaut, die in einer Schleife läuft.

## Stand im Plan (roadmap.md / vorhaben.md)
- Tempo «so schnell als möglich»: Paket 2 (Rechnen) dieses PR; Paket 1 (erstes Laden) als eigener PR; offen Paket 3 (Datenbank beim Start) und Paket 4 (späte Fitbit-Zeile, `#/features`).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. App ganz schliessen und neu öffnen: Heute zeigt Karten, Woche und Meilensteine wie vorher.
2. «Aktiv» und «Training» öffnen: Wochen und Zahlen stimmen wie vorher.
3. Ein Training der Uhr (Fitbit) wird mit der richtigen Uhrzeit vorgeschlagen (Sommer- und Winterzeit).
