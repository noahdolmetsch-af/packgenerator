# Merkliste mit Wetterfenster

PR · 11.12.2026 · Auftrag: Noah «2.1» (Ausbau der fünf stärksten Funktionen) und «1-7 alle umsetzen» (Abschlussprüfung A3); Thread «Mehr schwere MTB-Touren»

## Was ist neu
- Bei jeder Tour der Tourenvorschläge gibt es «Auf die Merkliste» (Knopf auf der Tourseite, Eintrag im ⋯-Menü der Karte). Eine gemerkte Tour trägt in der Liste die Zeile «Auf der Merkliste».
- Im Filter «Für dich» zeigt der neue Knopf «Merkliste» nur die gemerkten Touren. Jede nennt ihren besten Tag der nächsten zehn Tage («Bestes Fenster: Sa., 14.12. (gut)») oder sagt, dass kein guter Tag kommt. Das beste Fenster steht zuoberst.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Siehe `docs/decisions/merkliste.md`. Neu gespeichert wird nur eine Liste von Tour-Nummern (Einstellung `tourmerkliste`), wie bei den ausgeblendeten Touren; sie geht mit dem Backup mit.
- Selbsterklärend: ein Knopf im bestehenden Filter, ein erklärender Satz in der Ansicht, ein Leer-Zustand mit dem nächsten Schritt; nichts über dem Inhalt.

## Entscheide (eigene Datei `docs/decisions/merkliste.md`)
- 07.12.2026: Noah wählte «2.1». 10.12.2026: «1-7 alle umsetzen». 11.12.2026: «Ja, beide bauen» (neue gespeicherte Listen).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Träume › Tourenvorschläge, eine Tour öffnen, «Auf die Merkliste» tippen: der Knopf heisst «Auf der Merkliste».
2. Zurück in der Liste, im Filter unter «Für dich» «Merkliste (1)» einschalten: nur diese Tour, mit «Bestes Fenster: …».
3. Auf der Tour nochmals «Auf der Merkliste» tippen: sie verlässt die Liste, die Ansicht sagt «Noch nichts gemerkt».
