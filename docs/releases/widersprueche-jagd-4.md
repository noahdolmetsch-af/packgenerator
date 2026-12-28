# Ein abgesagtes Rennen sieht abgesagt aus, und der Rennmodus zählt nur bis zum letzten Tag

PR (Nummer folgt) · 28.12.2026 · Auftrag: Noah «ja» auf die Frage, ob die Widersprüche-Jagd bei den Rennen und den übrigen Bereichen weitergeht (Thread «Widersprüche auf der ganzen Live-Seite finden und beheben»).

## Was ist neu
- Ein Rennen, das du auf «Fällt aus» gesetzt hast, zeigt auf seiner Rennen-Seite (`#/race/<Tour>/…`) und im Rennen-Check (`#/racecheck/<Tour>`) die ruhige Seite der abgesagten Tour (`SkippedTour.svelte`, wie Planen, Packen, Tour-Seite und Rückblick): «Diese Tour fällt aus», «Wieder planen». Vorher zeigte die Rennen-Seite den ganzen Plan mit «Anmeldetag überfällig», «Velo-Service überfällig» und «Route laden und studieren», obwohl alle anderen Seiten der Tour «Fällt aus» sagten.
- Im Rennmodus zählt «Für Tag … speichern» (Kontaktpunkte) nie über den letzten Tag des Rennens (`stageOf(start, now, days)` in `src/lib/race/ride-lib.js`). Ein Rennen vom 21.6.2025, im Dezember 2026 geöffnet, sagte «Für Tag 556 speichern».
- Ein Ziel im Kompass ohne Schritte sagt «Noch keine Schritte» statt «0 von 0 Schritten» (`GoalCard.svelte`, `GoalCheck.svelte`).
- Die Fenster der Rennen-Planung (`PlanungSheet`, `PlanungStaende`, `PlanungUebernehmen`) schliessen sich jetzt ohne Fehler, auch wenn die Seite sie schon abgebaut hat (`dialog?.close()`): In deinem Logbuch steht vom 13.12. «Cannot read properties of null (reading 'close')» auf einer Rennen-Seite.

## Was fällt weg oder rutscht tiefer
- nichts. Die Reiter und Zeilen eines abgesagten Rennens sind nicht gelöscht: «Wieder planen» bringt alles zurück.

## Selbst entschieden
- Die ruhige Seite der abgesagten Tour wird für Rennen wiederverwendet, kein neuer Bau.
- Der Kompass-Fund ist eine Kleinigkeit in der Beschriftung; er hat keinen eigenen Test (reine Zeichenkette), die Wörter stehen bereits auf Deutsch.
- Nicht reproduzierbar und darum nicht angefasst: ein stiller Browserfehler («r») auf vier Seiten im Testlauf ohne Internet (Velos Pflege, Daten, Tennis, Touren); beim Einzelaufruf kam er nicht wieder.
- Selbsterklärend: keine neue Karte, kein neuer Knopf; nichts wird überladen.
- Nicht in den Daten repariert: das Rennen «Hope 1000 2025» hat in deinen Daten einen Kontrollpunkt «lucerne 303 2026» (112 km); das ist ein Dateneintrag, kein Programmfehler.

## Entscheide (eigene Datei `docs/decisions/widersprueche-jagd-4.md`)
- 28.12.2026: Noah «ja» (Runde 4: Rennen und übrige Bereiche).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rennen › ein Rennen auf «Fällt aus» setzen und seine Rennen-Seite öffnen: «Diese Tour fällt aus», «Wieder planen», keine Reiter.
2. Rennmodus eines vergangenen Rennens › Kontaktpunkte: der Knopf nennt den letzten Renntag.
3. Kompass › ein Ziel ohne Schritte: «Noch keine Schritte».
