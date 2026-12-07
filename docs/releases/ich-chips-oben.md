# Ich: Sprungchips direkt unter dem Titel

PR folgt · 07.12.2026 · Auftrag: Noah «1-5a» (Thread «Navigation der App verbessern»)

## Was ist neu
- Auf Ich stehen die Chips «Daten», «Einstellungen» und «Die App» direkt unter Titel, Suche und «Was du hier tun kannst», vor «Wartet auf dich» und «Strava verbinden». Ein Tipp springt wie bisher zum Abschnitt.

## Was fällt weg oder rutscht tiefer
- Die Chips sind nach oben gerutscht. «Wartet auf dich» und «Strava verbinden» rutschen dafür um eine Chipzeile tiefer (am Laptop ca. 70 px, am Handy ca. 100 px).

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter: Die Seite erklärt sich besser, weil «Einstellungen» schon auf dem ersten Bildschirm erreichbar ist; die Zeile gab es schon, sie wandert nur. Es stehen jetzt zwei Chipzeilen untereinander («Auf dieser Seite» und «Was mir gut tut · Tastenkürzel»); sie zu einer Zeile zu mischen wäre ein Umbau von `QuickLinks`, den ich nicht ungefragt mache.
- Kein neuer Text, keine neue Funktion, daher keine Fertig-Regel-Punkte und kein Eintrag in `features.js`.

## Entscheide (eigene Datei `docs/decisions/ich-chips-oben.md`)
- 07.12.2026: Alle fünf Navigations-Ideen gewählt, Ich-Chips nach oben.

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient Klarheit und Auffindbarkeit (Block 1); keine Änderung an `roadmap.md` oder `vorhaben.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Öffne Ich: Direkt unter der Suche stehen «Daten», «Einstellungen» und «Die App», danach «Was mir gut tut» und «Tastenkürzel».
2. Tippe «Einstellungen»: Die Seite springt zum Abschnitt Einstellungen.
3. Am Handy (390) und am Laptop (1440×800): «Einstellungen» ist ohne Scrollen sichtbar.
