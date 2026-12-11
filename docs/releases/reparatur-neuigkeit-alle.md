# Reparatur: zwei «Was ist neu»-Zeilen leuchten nicht mehr ins Leere

PR #(folgt) · 11.12.2026 · Auftrag: Koordinator (Haupt-Prüfung rot)

## Was ist neu
- Die Zeile «Alle Beobachtungen» und die Zeile «Gelöscht, Verlauf behalten» in «Was ist neu» wiesen auf eine Stelle, die erst mit Daten sichtbar wird (ein Link am Ende einer langen Karte, eine Liste nur bei gelöschten Sportarten mit Haken). Das Ausprobier-Prüfstück fand dort nichts zum Aufleuchten und wurde rot. Beide Zeilen sagen jetzt in einem Satz, wo man sie findet («Neu hier»-Hinweis), statt ein Leuchten zu versprechen.
- An der App selbst ändert sich nichts.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Wie bei den anderen Beobachtungs-Zeilen: `where:` mit deutschem Text statt `steps`; kein Test gelockert.
- Selbstprüfung: erklärt sich selbst (der Hinweis nennt den Ort), nichts überladen, nichts schlechter.

## Entscheide
- Keine neuen; Regel «Zeile ohne feste Stelle bekommt `where:`» gilt schon.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge)
1. Die Nachtprüfung / `main` wird wieder grün (Ausprobier-Prüfstück).
2. Einstellungen › Was ist neu: die beiden Zeilen zeigen unter dem Text, wo man sie findet.
