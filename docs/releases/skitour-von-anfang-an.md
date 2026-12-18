# Skitouren: von Anfang an mit Packliste und Ski-Wörtern

PR · 18.12.2026 · Auftrag: Noah «Alle vier Pakete nacheinander» (Thread «Skitour online als Nutzer durchklicken»), Paket 2 «Ski von Anfang an»: Funde A1, A2 und C14 des Klicktests

## Was ist neu
- **Die leere Packliste einer Skitour bietet die Vorschlagsliste an** (A1). Auf der Skitouren-Seite heisst der Hauptknopf einer Tour ohne Teile «Packliste füllen» (statt «Rucksack-Check öffnen» bei «0 von 0»). Auf der Packliste zeigt der Leerzustand «Vorschlagsliste ansehen» (auch wenn die Beispiel-Vorlagen «Tagestour» und «Hüttentour» nichts aus deinem Material ergeben würden). In der Vorschlagsliste setzt der Knopf **«Alles mitnehmen (n)»** auf einmal, was du hast, auf die Tour und legt Fehlendes als eigenes Teil an («unklar», nicht «besessen»); ein Rückgängig nimmt Tour und neue Teile zurück. Der Lawinen-Airbag bleibt draussen (optional). `fillPlan` in `startlists.js`, `fillStarter` in `Pack.svelte`.
- **Die Tour-Seite spricht Ski** (A2): die Routenkarte zeigt «Aufstiegszeit» (SAC-Führer) statt «Fahrzeit», lässt «Brunnen und Velo-Werkstätten» und «Andere Route von Ride with GPS» weg und verlinkt «Tour planen» und «Rucksack-Check»; die Notizen-Beispiele sprechen von Bulletin, LVS-Batterien und Hütte statt Bremsbelägen; der Lichthinweis fragt nur nach der Stirnlampe (keine Reflexweste, keine Fahrrad-Batterie); die Gruppe «Vorher und am Abend» nennt keine Velopflege; die Vorlagen-Zeile sagt «die letzte Tour dieser Art» statt «mit diesem Velo».
- **Ohne Tour steht «Tourenvorschläge» zuerst** auf der Skitouren-Seite (C14); mit Tour bleibt die Reihenfolge wie bisher.

## Was fällt weg oder rutscht tiefer
- Auf einer Skitour fallen die Velo-Karten weg (Werkstätten, Ride with GPS, «Route ändern» mit dem Velo-Router, Fahrrad-Licht). Mit einer Skitour ohne Tour rutschen Start-Check und Saison-Pflege eine Zeile tiefer.

## Selbst entschieden
- Der Knopf legt Teile als «unklar» an, nicht als «besessen»: die App behauptet nicht, dass du sie hast.
- Zwei Tipps statt einer auf der leeren Liste (Liste ansehen, dann «Alles mitnehmen»): man sieht, was entsteht.
- Selbst-erklärend geprüft: ein Hauptknopf, der sagt, was als Nächstes dran ist; nichts Neues über dem Inhalt; die Velo-Hinweise waren auf Skitouren schon falsch.
- Keine Datenänderung am Format: neue Teile sind gewöhnliche Teile (`db.items`), die Tour bekommt gewöhnliche Einträge.

## Entscheide (eigene Datei `docs/decisions/skitour-von-anfang-an.md`)
- 18.12.2026: Noahs Wahl «Alle vier Pakete nacheinander».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Neue Skitour planen. Skitouren › «Packliste füllen» › «Vorschlagsliste ansehen» › «Alles mitnehmen»: die Liste füllt sich, eine Meldung bietet Rückgängig, danach «Rucksack-Check öffnen» zählt «0 von n».
2. Routenkarte der Tour: «Aufstiegszeit», kein Ride-with-GPS-Link; Notizen-Beispiele mit Bulletin und Hütte.
