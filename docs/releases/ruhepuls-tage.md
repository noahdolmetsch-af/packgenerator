# Tage bis Ruhepuls normal

Auftrag: Noah 09.12.2026 («alle 1-12», Idee 12). Thread «Alle Auswertungen mit allen Daten sicherstellen».

## Was ist neu
- Auswerten › Verlauf, Karte «Deine höchsten HFV-Tage», unter «Nach einer langen Fahrt»: eine zweite Zeile sagt, wie viele Tage dein Ruhepuls nach einer Fahrt von 3 Stunden oder mehr bis zu deinem Üblichen brauchte (`recoveryAfterRides(table, today, 'rhr')`).

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend / nicht überladen / nicht schlechter: eine Zeile in der bestehenden Karte, nur bei genug Daten, keine Bewertung.
- «Zurück» heisst beim Ruhepuls: bei deinem Üblichen oder darunter.
- Die Zeile hängt am HFV-Hinweis wie die HFV-Zeile; ist er aus, steht sie nicht da.

## Entscheide
- `docs/decisions/ruhepuls-tage.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Verlauf, Karte «Deine höchsten HFV-Tage», nach unten: unter «Nach einer langen Fahrt» zwei Zeilen, HFV und Ruhepuls.
