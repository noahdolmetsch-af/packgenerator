# Tourenvorschlag-Seite aufgeräumt

PR folgt · 29.12.2026 · Auftrag: Noah «alle befunde lösen» (Thread «Tourenvorschlag-Seite mit impeccable testen»)

## Was ist neu
- Touren › Tourenvorschläge › eine Tour: **eine** Karte «Passt die Tour zu mir?» (Urteil, Fahrten, Gründe, «Zeilen wählen», Wohnort-Knopf) statt «Warum dieser Vorschlag?», rotem Kasten und «Passt die Tour zu mir?» einzeln. Die Warnung ist die erste rote Zeile.
- Die Zahlen stehen am Handy in drei Spalten unter der niedrigeren Karte, mit Technik als Zahl und einem kleinen Höhenprofil darunter (Tipp öffnet das grosse Profil). Die zweite Reihe «Kartengrund» ist weg (Ebenen-Knopf der Karte).
- Handy: «Auf die Merkliste» neben «Als Tour planen», Traum, GPX und «Nicht für mich» hinter «…»; der Satz «Als Nächstes» entfällt.
- «Heute nur 0 h frei» erscheint nicht mehr, wenn die Tour erst morgen sinnvoll startet.
- Leere Stellen mit Knopf: «Fahrten verbinden», «Wohnort setzen»; Neuland sagt in einem Satz, wenn nichts auf der Tour liegt; «neuer Kanton» nur mit Fahrten.
- «Wasser und Rast»: eine Suche (Brunnen, Werkstätten, Pumpen), Trinkwasser zuerst; langsame Kartendienste melden sich nach 15 Sekunden.
- Einkehr: «Passt für einen Kaffee» nur einmal; Edge-Erklärung hinter einer Zeile. Anstieg-Karte: runder Punkt statt Balken am Rand.

- Nachtrag (Noah «1a 2a 3a»): ein Satz unter dem Titel, die Seite beurteilt die Tour für den Wunschtag oder den Tag des besten Starts (Zeile «Beurteilt für …»), am Computer stehen Karte und Zahlen nebeneinander.

## Was fällt weg oder rutscht tiefer
- Kartengrund-Chips unter der Karte, der rote Kasten (nur noch bei abgeschalteter Zeile), die Karte «Passt die Tour zu mir?» als eigener Block, die zweite Brunnen-Suche, das «Aufklappen» des Profils am Handy (Profil steht klein bei den Zahlen), die Wörter «Karte öffnen» an den Faltzeilen (nur noch der Pfeil, für Screenreader bleibt das Wort).

## Selbst entschieden
- Reihenfolge Zahlen › Passt zu mir › Einkehr bleibt (Noahs Entscheide 07.12. und 21.12.); Profil nicht nach oben geschoben.
- «Weiter zu»-Zeile am Laptop nicht angefasst (gemeinsamer Baustein), nur als Frage.
- Selbstprüfung «erklärt sich die Seite selbst»: besser, weil die Warnung einmal und die Leerstellen mit Knopf dastehen; nichts Neues über dem Inhalt, nichts überladen.

## Entscheide (eigene Datei `docs/decisions/tourenseite-aufgeraeumt.md`)
- 29.12.2026: alle Funde bauen, «Worth thinking about» nur als Fragen (Noah).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts betroffen

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tourenvorschläge › eine schwere Tour: unter den Zahlen steht «Passt die Tour zu mir?» mit der roten Warnung als erster Zeile, kein zweiter Kasten.
2. Am Handy: Zahlen in drei Spalten, kleines Profil, «Auf die Merkliste» neben «Als Tour planen», «…» mit Traum, GPX, «Nicht für mich».
