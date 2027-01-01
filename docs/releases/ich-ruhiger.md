# Ich ruhiger: Funde des Impeccable-Tests gebaut

PR NNNN · 01.01.2027 · Auftrag: Noah «alle Befunde lösen F1-F7, 1-5a» (Thread «Ich-Seite mit impeccable testen»)

## Was ist neu
- Die Suche «Einstellung suchen» findet zuerst die Zeilen der Seite (Wohnort, Sprache, Darstellung, Backup … auch über «dunkel», «Mitteilung», «Papierkorb») und danach die Funktionen von Ich; unter jedem Treffer steht die Überschrift der Seite («Einstellungen», «Die App» …), kein Titel doppelt.
- «Auf dieser Seite» ist eine Reihe mit drei Sprüngen (Daten · Einstellungen · Die App). «Was mir gut tut» und «Tastenkürzel» stehen bei «Weitere Orte», die Tasten nur am Computer mit Maus.
- «Strava verbinden» steht nicht mehr als Karte oben; die Zeile «Verbindungen» sagt «Strava noch nicht verbunden · Fitbit, Google, See».
- Die zwei Hinweise «Suchst du …?» sind eine ruhige Zeile am Seitenende (Info-Zeichen statt Warndreieck); bei einer neuen App ohne Daten fehlt «Alles erledigt.».
- Die Version steht nur in der Zeile «Version … auf diesem Gerät»; die Überschrift «Hilfe» heisst «Die App».
- Kleinigkeiten: Wohnort kurz und deutsch («Zürich»), der Knopf «Daten behalten» heisst «Nicht löschen lassen».

## Was fällt weg oder rutscht tiefer
- Die Karte «Strava verbinden» (Titel, Knopf «Verbinden», «Später») auf Ich; der Weg führt über «Verbindungen».
- Zweite Chipreihe («Was mir gut tut», «Tastenkürzel») unter «Auf dieser Seite»; die beiden Chips stehen unter «Weitere Orte».
- Die Version im Untertitel und die Zeile «Version … · Neu in …» unter der Überschrift.
- Die beiden Hinweiskästen oben und unten (eine Zeile am Ende statt zwei).

## Selbst entschieden
- «Tastenkürzel» erscheint mit `pointer: fine` (Maus), nicht nur ab 900 px Breite; ein Computer mit Touch allein zeigt es nicht.
- Ich zeichnet die Karte «Strava verbinden» nicht mehr; die Datei `src/lib/strava/StravaConnect.svelte` bleibt bestehen, damit andere Stellen (Willkommen-Fenster) sie wiederverwenden können.
- Nicht gebaut (Noah hatte es abgewählt oder es ist keine Schwäche): die 32-px-Knöpfe in «Wartet auf dich» am Laptop (nur gemeldet), die Sprachzeile am Handy (Schalter in eigener Zeile).
- Selbsterklärend? Ja: eine Suche, die die Zeilen findet, die man sieht; nichts überladen (weniger Blöcke vor «Daten»); nichts schlechter (jede Funktion ist weiter erreichbar: Strava über «Verbindungen», die Suche findet Funktionen weiter).

## Entscheide (eigene Datei)
- 01.01.2027: `docs/decisions/ich-ruhiger.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- Impeccable-Test Ich: Funde F1–F7 gebaut.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich öffnen (Handy 390): eine Reihe «Daten · Einstellungen · Die App», «Daten» beginnt früher als vorher.
2. In der Suche «Wohnort» tippen: die Zeile «Wohnort» steht zuerst, darunter «Einstellungen»; ein Tipp öffnet das Fenster.
3. Am Computer: unter «Weitere Orte» stehen «Was mir gut tut» und «Tastenkürzel»; am Handy nur das erste.
4. Die Zeile «Verbindungen»: ohne verbundenes Strava steht dort «Strava noch nicht verbunden …».
