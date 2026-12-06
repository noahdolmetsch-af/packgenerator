# Pflege nach der Fahrt

PR folgt · 06.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5a» (Thread «Bereich Velos und Material verbessern», Velos 5a)

## Was ist neu
- Auf der Tour-Seite steht in der Übersicht, unter den Zahlen und der Karte, bei einer Tour der letzten zwei Wochen die ruhige Zeile «Danach fürs Velo». Sie sagt, was das Velo brauchen kann: nach einer **nassen** Fahrt Kette trocknen und ölen, nach einer **schmutzigen** das Velo waschen und die Kette reinigen und ölen, nach einer **langen** die Kette ölen und Reifen und Schrauben ansehen.
- «Gemacht: Velo gepflegt» schreibt dasselbe wie die Tasten auf Heute (Service an der Kette, nach einer schmutzigen Fahrt auch eine Wäsche), mit Rückgängig. Hat die Kette seit der Fahrt schon Pflege, steht nur noch «Die Kette wurde seit dieser Fahrt gepflegt.».
- «Es war schmutzig» markiert die Fahrt (nochmals tippen nimmt es zurück); nur du weisst es, die App kann es nicht messen.
- «Lang» heisst ab 100 km oder 4 Stunden; die Zahlen stehen unter Velopflege › Verschleiss › Erinnerungen und sind änderbar (leer = nie lang).
- Ab der zweiten Fahrt, die Pflege brauchte, steht ruhig «Nach 8 von 10 Fahrten, die Pflege brauchten, hast du die Kette gepflegt» (nie als Wertung).
- Unverändert: die Nass-Erinnerung auf «Verschleiss» und am Handy um 19:00.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die Zeile steht in der Übersicht der Tour-Seite unter Zahlen und Karte (Inhalt zuerst), nicht in einem neuen Block oben.
- «Lang» nach Stunden gilt nur dort, wo die Tour eine Fahrzeit hat; im Fahrtenbuch stehen nur km, dort zählt nur die Strecke.
- Die Markierung «schmutzig» liegt in den Einstellungen (`griff.dirty`, pro Velo und Tag, 120 Tage), nicht an der Fahrt, damit ein neuer Strava-Import sie nicht überschreibt. Kein neues Datenbankfeld; Backup von Noah lag vor (06.12. 08:16).
- Prüfregel «selbsterklärend, nie überladen, nie schlechter» (06.12.): die Zeile sagt in einem Satz pro Grund, was zu tun ist; sie ist eine kleine Karte in der Übersicht, nichts steht neu oben oder an einer anderen Stelle; ohne Pflegebedarf und mit schon gepflegter Kette bleibt sie ruhig oder fehlt, Verschleiss-Seite und Handy-Erinnerung sind unverändert.
- Keine Erinnerung am Handy für «schmutzig» und «lang» (nur die Nass-Erinnerung wie bisher), weil die App «schmutzig» nicht selbst erkennt.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 06.12.2026: Noah «1a 2a 3a 4a 5a» (`docs/decisions/pflege-nach-der-fahrt.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- Velos 5a «Pflege nach der Fahrt»: umgesetzt (nass, schmutzig, lang).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Unter Touren eine Tour der letzten zwei Wochen öffnen: unter den Zahlen steht «Danach fürs Velo».
2. «Es war schmutzig» tippen: die Zeile sagt «Schmutzig: das Velo waschen, die Kette reinigen und ölen.»; nochmals tippen nimmt es zurück.
3. «Gemacht: Velo gepflegt» tippen: die Zeile sagt, dass die Kette gepflegt wurde; «Rückgängig» in der Meldung nimmt es zurück.
