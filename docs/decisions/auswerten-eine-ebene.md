# Auswerten › Analyse: eine Ebene

06.12.2026 · Auftrag: Noah «Ja, eine Ebene» (Entscheid-Karte im Thread «Design-Potenzial der App aufzeigen», Empfehlung der Karte; Entwurf aus Noahs «1-5a» 05.12.2026, Bereich 5 Analyse)

- **Eine Reihe**: Analyse hatte zwei gleich aussehende Chip-Reihen übereinander (die Schwesterseiten des Reiters «Verlauf» und die sechs Teile der Analyse) und dazwischen die Karte «Daten aus / Zeitraum». Jetzt steht nur die Reihe der sechs Teile (`solo` an der Seite `analyse` in `src/lib/nav.js`; `PlaceTabs.svelte` zeigt dann keine Schwesterchips).
- **Rückweg**: ein stiller Link «‹ Verlauf» über dem Titel führt zu den Schwesterseiten; am Computer stehen sie ausserdem in der Seitenleiste, am Handy im Reiter «Verlauf» und in «Mehr in Auswerten».
- **Reihenfolge**: Titel, die sechs Teile, dann «Daten aus / Zeitraum», dann der Inhalt: die Karte gehört zum Teil darunter.
- **Nicht geändert**: die Unterseiten einer Kennzahl (`#/auswerten/analyse/<Wert>`) behalten die Schwesterchips; alle Adressen bleiben.
