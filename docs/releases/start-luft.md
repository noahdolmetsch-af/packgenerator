# App-Start wieder mit Luft (seltene Fenster laden beim ersten Öffnen)

19.12.2026 · Auftrag: Hinweis des Grössen-Wächters «Der App-Start ist mit 4,98 von 5 MB fast an der Grenze», Koordinator an Thread «App kleiner und schlanker machen» (Noah: «ich verstehe nicht»)

## Was ist neu
- Der Teil der App, den das Handy vor dem ersten Bild lädt (Grössen-Wächter `scripts/size-guard.mjs`, Grenze 5,0 MB), ist von 4,97 auf 4,68 MB geschrumpft (94 % statt 99 %). Gut 300 KB sind wieder frei; die Grenze bleibt gleich.
- Dafür werden selten geöffnete Fenster erst geladen, wenn man sie öffnet (`{#await import(…)}` an der Stelle, die sie schon bisher nur bei Bedarf zeigte): Komoot, Werte messen und Velo-Schnelleingabe (Heute › Velo-Karten), im Fenster «Neu» die To-do-, Listen-, Werkstatt- und Problem-Teile, Formulare und Vorlagen der Eingabe-Leiste, Sprüche, Gewohnheiten, Meditation starten, Tipps zur Seite, «Diese Woche einplanen», Foto zuschneiden, das Abhaken-Fenster und die Meditations-Ansicht (nur während eine Sitzung läuft).
- Die Hilfe-Antworten der Suche (`src/lib/clear/help.js` mit den «So geht's»-Texten) laden, sobald die Suche geöffnet oder benutzt wird. `isQuestion` steht dafür in der kleinen Datei `src/lib/clear/frage.js` (help.js gibt es weiter, unverändert für die Tests).

## Was fällt weg oder rutscht tiefer
- nichts. Ein Fenster, das in den ersten Augenblicken nach dem Start geöffnet wird, braucht beim ersten Mal ein paar Millisekunden länger (die Datei liegt offline im Speicher der App).

## Selbst entschieden
- Selbsterklärend, nichts überladen, nichts schlechter: Keine Seite und kein Fenster sieht anders aus; nur der Zeitpunkt des Ladens ändert sich.
- Nur Fenster, die schon bisher hinter einer Bedingung standen (`{#if …}`), plus Abhaken und Meditations-Ansicht (sie zeigen sich nur mit Haken-Auswahl bzw. laufender Sitzung). «Neu», die Stoppuhr und die Suche selbst bleiben im Start, weil sie sofort bereit sein müssen.
- Keine «Was ist neu»-Datei: für Noah ändert sich nichts Sichtbares (Patch-Nummer).

## Entscheide (eigene Datei `docs/decisions/start-luft.md`)
- 19.12.2026: Platz im Start durch spätes Laden seltener Fenster, Grenze nicht erhöht.

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts geändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute öffnen: alles erscheint wie vorher.
2. «+ Neu» › «To-do» und «Werkstattbesuch» öffnen: die Fenster kommen wie vorher.
3. Auf Heute eine Gewohnheit lange drücken (Abhaken-Fenster) und die Suche mit einer Frage («Wo stelle ich das Backup ein?») benutzen: Antworten wie vorher.
