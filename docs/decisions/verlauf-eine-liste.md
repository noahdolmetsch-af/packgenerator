# Verlauf als eine Liste

29.12.2026 · Auftrag: Noah «4a» (Thread «Kette geölt schnell erfassen», Schritt 2 von 2; Schritt 1: `docs/decisions/am-velo-gemacht.md`)

- **Log und Verlauf werden eine Liste «Verlauf»** direkt auf der Velo-Seite (Pflege-Reiter eines Velos, Karte «Verlauf»). Alles in der Reihenfolge der Zeit, neueste zuerst: **Pflege** (Kette, Wäsche, Dichtmilch, Reifen, Etwas anderes, Prüfungen eines Teils), **Reparaturen** (erledigte Aufgaben), **Werkstatt**, **ersetzte Teile**, **Checks**. Verworfen: zwei Listen nebeneinander (das war der Zustand davor: «Verlauf» ohne Wäschen und eigene Pflege, «Logbuch» ohne Preise und Filter).
- **Filter und Summe** bleiben wie im bisherigen Verlauf (Art, Jahr, Summe der Preise, gleiche Zahl wie «Kosten» in «Auf einen Blick»); neu die Chips «Pflege» und «Reparaturen». Pflege und Reparaturen kosten in der Liste nichts (kein Preis erfasst), die Summe ändert sich nicht.
- **Das zugeklappte «Logbuch: alles, was gemacht wurde»** unter «Mehr» fällt weg. Seine Daten bleiben die gleichen (Teile-Verlauf, Wäschen, erledigte Aufgaben), `bikeLog` bleibt für die Zahlen der Pflege-Übersicht.
- **Nichts wird doppelt gezeigt:** ein Eintrag, den ein Werkstattbesuch oder ein fertiger Check selbst geschrieben hat (`visitId`, `inspectionId`), steht nur in der Zeile des Besuchs oder des Checks. Am selben Tag stehen Check, Werkstatt, Reparatur, Teile vor der Pflege.
- **Eingeordnet:** früher als «Teil gewartet» unter «Teile» gezählte Eigen-Wartungen (zum Beispiel Kette geölt) stehen jetzt unter «Pflege»; unter «Teile» stehen nur selbst ersetzte Teile.
