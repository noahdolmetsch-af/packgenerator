# Wöchentlich: Sonntags-Erinnerung zum Planen der nächsten Woche (Teil 2c)

PR #<Nummer> · 16.12.2026 · Auftrag: Noah «1-5a» 13.12.2026 (Teil 2c), «ja» 16.12.2026; Thread «Trainingswoche jede Woche leicht anpassen»

## Was ist neu
- Ich › Erinnerungen aufs Handy, Karte «Täglich»: neuer Schalter «Wöchentlich». Jeden Sonntag zu der Zeit, die du wählst (am Anfang 18:00), eine Nachricht «Nächste Woche planen» mit Weg zu Woche planen. Aus am Anfang, wie alle Schalter der Karte.
- Die Nachricht bleibt weg, wenn die nächste Woche schon geplant ist (Woche planen mit «Fertig» abgeschlossen, `week.planned`). Sie kommt nur sonntags (Wochentag-Einschränkung im Eintrag von `push/taeglich.js`).
- Wochenkarte auf Heute (Sonntag ab 17 Uhr bis Montag 12 Uhr, gab es schon): eine Zeile mehr, «Die nächste Woche ist geplant.» oder «… noch nicht geplant.» (am Montag «Diese Woche …»). Keine neue Karte, Heute wird nicht länger.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Die «Karte auf Heute» aus dem Vorschlag ist die schon vorhandene Wochenkarte (Sonntag ab 17:00 mit «Nächste Woche planen»); sie bekommt nur den Planstand. Eine zweite Karte wäre doppelt.
- «Geplant» heisst: «Woche planen» wurde für die Woche mit «Fertig» abgeschlossen; einzelne eingetragene Einheiten ohne Abschluss zählen nicht.
- Läuft über die bestehende Täglich-Liste und die Handy-Nachrichten, kein neuer Server, kein `api/`, keine neuen Daten ausser dem Zeitpunkt-Eintrag `weekplanRemind` (wie die anderen Täglich-Zeiten).
- Der Titel der Nachricht ist «Nächste Woche planen», der Text «Die nächste Woche ist noch nicht geplant. Zwei Minuten?».

## Entscheide (eigene Datei `docs/decisions/woechentlich-erinnerung.md`)
- 16.12.2026: Teil 2c wird gebaut (Noah «ja»); der Funktionsstopp entfällt.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Erinnerungen aufs Handy: Karte «Täglich» zeigt «Wöchentlich», aus; einschalten zeigt 18:00; eine eigene Zeit bleibt nach dem Neuladen.
2. Sonntagabend Heute: die Wochenkarte sagt, ob die nächste Woche geplant ist.
