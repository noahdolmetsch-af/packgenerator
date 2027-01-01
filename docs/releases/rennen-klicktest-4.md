# Ziel und Plan nebeneinander, Tempo-Zahlen zum Antippen, Gewichte erklärt (La-Gloria-Klicktest, Paket 4)

31.12.2026 · Auftrag: Noah «1b 2c 3a» zu den drei offenen Punkten des Durchklickens von La Gloria (Thread «La-Gloria-Rennplanung live durchklicken»)

## Was ist neu
- **Ziel und Plan (1b):** Bei einem Rennen steht auf der Tour-Seite «Ziel: 2 Tage» und daneben in Orange «Plan braucht 4», wenn der Zeitplan mehr oder weniger Tage braucht. Ein Tipp öffnet die Strategie.
- **Tempo (2c):** Unter dem Tempo im Flachen stehen deine Vergleichszahlen als Chips («29 · leer, deine Fahrten», «45 · beladen, deine Fahrten», «25 · Standard»). Ein Tipp trägt die Zahl ein. Ist beladen schneller als leer, sagt ein Satz «mit Vorsicht».
- **Gewichte (3a):** Der Rig-Vergleich («ohne Velo, Essen und Wasser») und die Linie «Gesamtgewicht entlang der Route» («beginnt mit Velo und gepackten Dingen») sagen, was in ihrer Zahl steckt.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Seiten-Check «erklärt sich selbst, nichts überladen, nichts schlechter»: der Chip erscheint nur, wenn Ziel und Plan auseinanderliegen; die Chips unter dem Tempo-Feld nur bei Rennen mit Strategie; die Gewichts-Sätze sind je eine Zeile.
- `trip.days` wird nicht von selbst geändert; die Tour-Seite zeigt nur beide Zahlen.
- Das Rennen von 2024 («17 km/h») ist kein Chip, weil es nur als Text gespeichert ist.
- Keine neue Funktion im Katalog; `docs/app-stand.md` bleibt (Wörter bestehender Zeilen).

## Entscheide (eigene Datei `docs/decisions/rennen-klicktest-4.md`)
- 31.12.2026: Wahl 1b, 2c, 3a.

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tour-Seite von La Gloria (Planen): «Ziel: 2 Tage» und orange «Plan braucht 4» (kann ein paar Sekunden nach dem Öffnen erscheinen).
2. Strategie › Die Annahmen: unter «Tempo im Flachen» Chips; ein Tipp auf «25 · Standard» setzt 25.
3. Vorbereiten › Rig-Vergleich und «Gesamtgewicht entlang der Route»: je ein Satz unter der Zahl.
