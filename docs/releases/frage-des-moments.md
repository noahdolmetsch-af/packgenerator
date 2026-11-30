# Eine Frage für den Moment

PR #<Nummer> · Auftrag: Noah «1-5a» vom 30.11.2026 (Thread «Wie geht's-Fragen täglich sichtbar machen»), Thema A der Datenanalyse

## Was ist neu
- Heute: unter dem Gruss steht eine Zeile «Frage am Morgen» (Schlaf, dann Akku) oder «Frage am Abend» (Stimmung, dann Zufriedenheit). Eine Frage nach der anderen, ein Tipp beantwortet sie, gespeichert ist sie sofort. Danach steht eine Zeile mit Haken: «Akku 8 · dein Übliches 6,4» (das Übliche erst ab fünf Tagen mit Antwort).
- «Heute nicht» legt die Fragen weg (morgens bis zur Abendrunde, abends bis morgen); «Ändern» korrigiert eine Antwort (eine Zeile pro Frage und Tag); sind alle beantwortet, steht «Danke, für jetzt genug» und «Weitere Fragen» öffnet die Runde.
- Der Abend fragt von selbst etwa 8 statt 20 Fragen: 12 Fragen sind nicht mehr von Anfang an an (Kaffee, Energieräuber, Kopf, Moment, Verbundenheit, Lächeln, Alleinsein, allein gut, Wetter, Luft, Umplanen, Pokal). Nichts ist gelöscht: sie stehen in «Wi gaht's?» und lassen sich mit einem Schalter wieder anschalten, und je eine kommt ab und zu als «Frage des Tages» in die Runde.
- Im Fenster der Runde stehen die vier Kernfragen vorn (Morgen: Schlaf, Akku; Abend: Stimmung, Zufriedenheit, Akku).
- Neue Dateien: `src/lib/abfragen/kern.js` (Regeln, ohne Datenbank), `src/lib/home/heute/bausteine/FrageDesMoments.svelte`, `src/lib/i18n/de/frage-moment.js`.

## Was fällt weg oder rutscht tiefer
- Zwölf Fragen sind nicht mehr von Anfang an an (siehe oben); wer sie schon hat, behält seine Einstellung. Dazu gehören Eingaben für «Was mir gut tut» (Energieräuber, allein, allein gut, umplanen) und Wohl-Angaben (Moment, Kaffee): sie kommen jetzt als «Frage des Tages» oder nach dem Einschalten.
- Der Bereich «Freunde» hat von Anfang an keine Frage mehr an (alle vier Fragen sind in der Auswahl).

## Selbst entschieden
- Die Zeile sitzt im Platz «gruss» mit Reihenfolge 3, also als erste Karte direkt unter dem Gruss (vor «Für heute»), damit sie ohne Scrollen sichtbar ist (bei Reihenfolge 15 stand sie erst nach «Heute abhaken»).
- Abends zeigt sie sich von 18:00 bis 23:59, nach Mitternacht und vor 05:00 gar nicht; tagsüber fragt sie weiter die Morgenfragen, bis sie beantwortet oder weggelegt sind.
- Eine Antwort aus der Zeile ist dieselbe Zeile wie aus der Runde (eine pro Frage und Tag); die letzte zählt.
- Noch nicht in diesem PR: Erinnerung am Abend und «Hat der Vorschlag gepasst?» (Thema C), der Ort «Was die App über dich weiss» (Thema D).

## Entscheide (eigene Datei `docs/decisions/frage-des-moments.md`)
- 30.11.2026: fünf Analyse-Ziele, zuerst Datenbasis und tägliche Frage (Noah «1-5a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Datenanalyse: Thema A (Fragen täglich) hier fertig; B Datenbasis, C Erinnerung, D «Was die App über dich weiss», E «Frag deine Daten» aus Antworten folgen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute am Morgen: «Frage am Morgen» mit Schlaf, ein Tipp, dann Akku.
2. Heute ab 18:00: «Frage am Abend» mit Stimmung und Zufriedenheit.
3. Ich › Deine Fragen: «19 Fragen an»; eine ausgeschaltete Frage wieder anschalten.
