# Hilfe und Erinnerungen je auf einer Seite

PR (Nummer folgt) · 19.12.2026 · Auftrag: Noah «1-4a» (Thread «App vereinfachen, Doppeltes entfernen»)

## Was ist neu
- **«Hilfe und Funktionen» ist eine Seite mit drei Ansichten:** Funktionen, Mit Schritten (das bisherige Handbuch) und Karte (die bisherige «Karte der App»). Alle drei lasen schon dieselbe Liste (`src/lib/features.js`, 536 Funktionen); jetzt stehen sie unter einem Titel (`Features.svelte` ist der Rahmen, `Handbook.svelte` und `AppMap.svelte` zeichnen mit `embedded` nur den Inhalt).
- **«Erinnerungen» ist eine Seite:** «In der App», «Aufs Handy» und «Hinweise» sind Zeilen, die sich an Ort und Stelle öffnen (`src/pages/Erinnerungen.svelte`, dasselbe Muster wie «Ruhig und persönlich»). Die Zeile «Termine» führt zur eigenen Seite, weil Termine und Aufgaben ein Kalender mit Wochenraster sind.
- Doku: Im App-Stand standen die Zeile «Heute» und der Absatz zur Ordnung der Orte zweimal; je eine Fassung ist weg.

## Was fällt weg oder rutscht tiefer
- Die Zeile «Karte der App» unter Ich (sie ist jetzt die Ansicht «Karte» in «Hilfe und Funktionen»; `#/me/karte` öffnet sie).
- Die Zeile «Handbuch» in «Hilfe und Funktionen» (sie ist jetzt die Ansicht «Mit Schritten»; `#/me/handbook` öffnet sie).
- Die Reiterzeile «In der App · Aufs Handy · Hinweise · Termine» auf den drei Erinnerungs-Seiten (die Zeilen der einen Seite ersetzen sie); auf der Seite «Termine» bleibt sie als Weg zurück.
- Alle Adressen bleiben gültig (`#/features`, `#/me/handbook`, `#/me/karte`, `#/me/reminders`, `#/me/push`, `#/me/hinweise`, `#/me/agenda`).

## Selbst entschieden
- Prüfregel (Block 1): erklärt sich die Seite selbst? Ja, ein Titel und eine Zeile mit den Ansichten bzw. Zeilen statt dreier gleicher Türen. Überladen? Nein, es kommt nichts hinzu, die Ansichten zeigen dasselbe wie vorher. Schlechter? Ein Tipp mehr bis zum Handbuch entfällt (vorher Zeile, jetzt Ansicht, gleich viele Tipps).
- «Termine und Aufgaben» (Google Kalender mit Wochenraster) wird nicht in die Seite eingebettet: Es ist keine Einstellung der Erinnerungen, sondern ein eigener Kalender.
- Die Daten bleiben unberührt (nur Anzeige); keine neue Adresse, kein neuer Speicher.

## Entscheide (eigene Datei `docs/decisions/vereinfachen-doppeltes.md`)
- 19.12.2026: Noah «1-4a» auf den Befund «Doppeltes in der App».

## Stand im Plan (roadmap.md / vorhaben.md)
- Vereinfachen (Navigationstest 13.12.): Funktionsverzeichnis und Erinnerungen zusammengelegt; «Selten gebraucht» wartet auf Noahs Liste.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Hilfe und Funktionen › «Mit Schritten» und «Karte»: Handbuch und Karte stehen unter demselben Titel; `#/me/handbook?f=pace` öffnet die Funktion.
2. Ich › Erinnerungen › «Aufs Handy»: die Schalter öffnen sich unter der Zeile; ein zweiter Tipp schliesst sie.
3. Die Adressen `#/me/push` und `#/me/hinweise` öffnen die Seite mit der passenden Zeile offen.
