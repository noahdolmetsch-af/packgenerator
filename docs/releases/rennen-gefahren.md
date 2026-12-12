# Haken «Rennen gefahren»

PR #(folgt) · 12.12.2026 · Auftrag: Noah «1-5a» (07.12.2026), «1-7 alle umsetzen» (10.12.2026), «ja» (12.12.2026), Thread «App reagiert auf jeden Haken»

## Was ist neu
- Auf der Rennseite, Reiter «Danach», steht als erste Box «Rennen gefahren». Ab dem Renntag gibt es den Knopf «Rennen gefahren».
- Nach dem Tipp zeigt die Box «Gefahren am …», einen ruhigen Satz («Rennen gefahren: … km in … Tagen. Ruh dich gut aus; der Rückblick wartet, bis du Lust hast.») und «Rückblick schreiben» (öffnet den Rückblick der Tour). «Zurücknehmen» entfernt den Haken wieder, dazu gibt es «Rückgängig» für 8 Sekunden.

## Was fällt weg oder rutscht tiefer
- nichts (die anderen Boxen rutschen eine Zeile nach unten)

## Selbst entschieden
- Der Haken liegt im gespeicherten Rennen (Feld `ridden`), nicht als neue Sportart auf Heute: Heute bleibt unverändert, es entsteht keine doppelte Zählung mit Strava.
- Der Satz folgt dem Schalter «Sätze zu deinen Zahlen»; aus heisst: nur Tag und Rückblick-Knopf.
- Vor dem Renntag ist der Knopf aus und sagt, ab wann er geht.
- Prüfregel: Die Seite erklärt sich selbst, nichts ist überladen, nichts ist schlechter geworden.

## Entscheide (eigene Datei `docs/decisions/rennen-gefahren.md`)
- 12.12.2026: Haken am Rennen, nicht auf Heute.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rennen › Muster-Rennen › Danach: Die erste Box heisst «Rennen gefahren».
2. Beim Muster-Rennen (startet in der Zukunft) ist der Knopf aus und nennt den Tag; bei einem Rennen von heute oder früher geht er.
3. Tippen: «Gefahren am …», ein Satz, «Rückblick schreiben». «Zurücknehmen» macht es rückgängig.
