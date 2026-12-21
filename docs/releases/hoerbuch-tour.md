# Hörbuch für die Tour

21.12.2026 · Auftrag: Noah «hörbücher ausbauen», Idee 1, Antworten «1b 2c 3b 4a 5b» (Thread «Hören und Hörbücher ausbauen»)

## Was ist neu
- **Regal «Passt zu deiner Tour …»** ganz oben auf Hören › Hörbücher, sobald eine Tour in den nächsten sieben Tagen startet: Bücher der passenden Art (Velo und Reise: Abenteuer, Ski und Wandern: Schweiz und Berge), etwa so lange wie die Fahrt zuerst, lange Bücher mit «Reicht für 3 Fahrten».
- **Im Fenster eines Buchs** steht dann die Zeile «Für deine Tour am …: 5 Kapitel, 3 h 10 min» mit dem Knopf «Für die Tour aufs Handy laden»: so viele Kapitel, wie die Fahrt dauert, ab dem Kapitel, bei dem du bist.
- **Karte «Bereit für heute?»:** Läuft gerade kein Hörbuch, schlägt die Karte eines für die Fahrt vor, mit «Anhören», «Andere Hörbücher» und demselben Knopf zum Laden.

## Was fällt weg oder rutscht tiefer
- nichts. Läuft schon ein Hörbuch, bleibt die Karte wie bisher («Für die Fahrt» zeigt seine nächsten Kapitel).

## Selbst entschieden
- Die Fahrzeit kommt aus derselben Stelle wie «Für die Fahrt» (`rideMinutes`); ohne bekannte Fahrzeit gelten 2 Stunden.
- Die Bücher kommen aus den Regalen, die die Seite schon lädt (kein zusätzlicher Abruf).
- Geladene Kapitel gehen wie alles auf dem Handy nach 7 Tagen, wenn sie gehört sind.
- Selbsterklärend, nichts überladen, nichts schlechter: das Regal steht nur bei einer Tour in den nächsten 7 Tagen und nur ohne Filter; auf der Karte nur, wenn kein Buch läuft.

## Entscheide (eigene Datei `docs/decisions/hoerbuch-tour.md`)
- 21.12.2026: Noah «1b 2c 3b 4a 5b».

## Stand im Plan (roadmap.md / vorhaben.md)
- Hörbücher: Seite und Idee 1 gebaut; danach «mehr Folgen und Quellen» für ganz Hören, dann die Fragen zu den Ideen 2 bis 4.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Tour für übermorgen planen, dann Ich › Hören › Hörbücher: oben «Passt zu deiner Tour am …» mit «Etwa eine Fahrt» oder «Reicht für n Fahrten».
2. Ein Buch im Regal tippen: Im Fenster steht «Für deine Tour am …» mit «Für die Tour aufs Handy laden»; tippen: «… Kapitel sind auf dem Handy».
3. Am Tourtag (ohne laufendes Hörbuch) die Karte «Bereit für heute?» öffnen: «Hörbuch für die Fahrt» mit «Anhören».
