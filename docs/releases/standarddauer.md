# Überall dieselbe übliche Dauer

PR (Nummer folgt) · 30.11.2026 · Auftrag: Noah «a» (Thread «Abhaken auf einen Blick verbessern»)

## Was ist neu
- Die Auswertungen schätzen einen Haken ohne gemessene Zeit mit der üblichen Dauer nach dem **Namen** der Sportart, genau wie die Liste «Übliche Dauer». Eine selbst angelegte Sportart wie Eishockey zählt dort mit 120 statt mit 60 Minuten.

## Was fällt weg oder rutscht tiefer
- Nichts. Die Stunden einzelner selbst angelegter Sportarten ändern sich leicht (bei Noahs Daten rund −0,7 Stunden von 1'742).

## Selbst entschieden
- Keine neue Funktion: eine Zeile in `docs/app-stand.md` und die Neuigkeiten; nichts im Speicherformat.
- Der Standard stammt aus PR 1940 («Gestern stimmt», «Nur abhaken»), der schon online ist; dieser PR ändert nur, wo die Auswertung ihn nachschlägt.

## Entscheide (eigene Datei `docs/decisions/standarddauer.md`)
- 30.11.2026: a.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Aktiv › Meine Aktivitäten › Übliche Dauer: Minuten einer Sportart wie Eishockey merken.
2. Auswerten › Sportjahr: ein Haken ohne Zeit zählt mit diesen Minuten («ca.»).
