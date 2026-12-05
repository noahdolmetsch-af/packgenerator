# Rennplanung: Listen, Lichter-Rechnung und Erinnerung pro Punkt

PR (Nummer folgt) · 05.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5b» und «so baue» (Thread «Rennen»), Schritte 2 bis 4 von 6

## Was ist neu
- Jeder Punkt in «Planung» öffnet ein Fenster (`PlanungSheet.svelte`) mit Notiz, Erinnerung und dem Knopf «Dorthin gehen» (zum bisherigen Teil des Rennens).
- **Schritt 2, Listen:** Flaschen, Halterungen und Hygiene sind eigene Listen pro Rennen (Dinge hinzufügen, dabei Vorschläge aus den eigenen Dingen, abhaken, löschen; Flaschen mit Litern). Der Punkt zeigt «x von y bereit»; bei den Flaschen steht die Literzahl neben der längsten Strecke ohne Wasser der Route.
- **Schritt 3, Lichter-Rechnung:** Die Lichter der Packliste mit Leuchtdauer (`runH`) und Ladezeit (`chargeH`), je Rennen abwählbar; zwei Balken: längste Nacht im Plan (gleiche Zählung wie «Licht» im Teil «Strecke», `darkRiding`) gegen die Leuchtdauer der mitgenommenen Lichter. Fehlt etwas, steht «x Std der Nacht sind nicht abgedeckt» (Punkt wird orange).
- **Schritt 4, Erinnerung:** «Erinnere mich»: eine Woche, 3 Tage, am Vorabend oder eigenes Datum. Es entsteht ein To-do mit Tag in Merken (Bereich Touren, `src` = `planung:<Rennen>:<Punkt>`); ein zweiter Tipp nimmt es zurück. Ändert sich das Startdatum, rutschen Erinnerung und To-do mit.
- Gespeichert wird alles im Rennen (`stored.planung`: `lists`, `notes`, `lightsOff`, `remind`), also in Sicherung und Sync; keine neue Tabelle, keine neue Dexie-Version.

## Was fällt weg oder rutscht tiefer
- Ein Tipp auf eine Zeile der Planung führt nicht mehr direkt zum Teil, sondern öffnet zuerst das Fenster; der Weg zum Teil ist der Knopf «Dorthin gehen» (ein Tipp mehr).

## Selbst entschieden
- Lichter brennen nacheinander, darum werden die Stunden der mitgenommenen Lichter addiert (ein Rücklicht, das gleichzeitig leuchtet, zählt also mit; wer es nicht zählen will, wählt es ab).
- Bei den Flaschen steht nur die Literzahl neben der längsten Strecke ohne Wasser, ohne Urteil «reicht»: dafür gibt es keine Regel in der App, und ich habe keine erfunden.
- «Aus meinen Dingen wählen» ist das Eingabefeld mit Vorschlägen (Datalist) statt einer eigenen Auswahl.
- Das Fenster ist am 320×568-Handy im Wächter «Nie abgeschnitten» noch nicht aufgenommen: der Fuss liegt dort 2 px daneben, wie beim Fenster der Standardwoche.
- Backup: es ändert sich kein Format (nur Felder im bestehenden Rennen-Eintrag); der Test mit einer Kopie der Sicherung folgt vor dem PR.

## Entscheide (eigene Datei `docs/decisions/rennplanung.md`)
- 05.12.2026: Noah «1a 2a 3a 4a 5b» (siehe Datei, Schritte 2 bis 4)

## Stand im Plan (roadmap.md / vorhaben.md)
- Rennplanung: Schritte 1 bis 4 von 6; 5 (Übernehmen) und 6 (benannte Stände) folgen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rennen › Planung › «Flaschen» antippen: eine Flasche mit 0,75 l hinzufügen und abhaken; der Punkt sagt «1 bereit».
2. «3 Tage vorher» antippen: Tag erscheint, Glocke an der Zeile, To-do in Merken. Nochmal antippen: weg.
3. «Lichter» antippen: die Lichter der Packliste, Balken Nacht gegen Leuchtdauer.
