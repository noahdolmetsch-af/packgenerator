# Skitouren: der Weg zur Route

PR · 18.12.2026 · Auftrag: Noah «Alle vier Pakete nacheinander» (Thread «Skitour online als Nutzer durchklicken»), Paket 3 «Weg zur Route»: Funde A4, A5, B6, B7 des Klicktests

## Was ist neu
- **Die Ski-Vorschläge bleiben im Reiter «Skitouren»** (B6): `#/trips/vorschlaege/ski` und die Seite einer Skiroute (`…/sk-<n>`) leuchten in Reiterleiste, Pfadzeile und Seitenleiste als «Touren › Skitouren › Tourenvorschläge», nicht mehr als «Abenteuer › Träume» (`SKI_SUGGESTIONS` in `src/lib/nav.js`). Die Mountainbike-Seite bleibt dort.
- **Der Filter steht gleich nach dem Vorschlag des Tages** (B7), nicht mehr als Letztes der Seite; dazu der Link «Karte der Vorschläge», der zur Karte springt.
- **Die Karte «Zug zum Start und zurück» auf «Tour planen» fragt den Heimbahnhof selbst** (A4): Feld und «Nächsten Bahnhof von zuhause suchen» wie bei den Mountainbike-Vorschlägen (`src/lib/vorschlaege/HeimWahl.svelte`, dieselbe Einstellung `vs.heimbahnhof`), dazu «Heimbahnhof ändern». Vorher verwies sie auf eine Wahl, die es auf der Skiseite nicht gibt.
- **Ohne Wohnort sagt der Filter «Anfahrt»**, dass die Anfahrt ab dem Zürcher Hauptbahnhof zählt, und bietet «Wohnort setzen» an (A5; das Fenster «Dein Wohnort» aus Ich).

## Was fällt weg oder rutscht tiefer
- Der Filter steht nicht mehr am Seitenende, die Karte der Vorschläge rutscht dafür eine Zeile (Link) näher: sie bleibt am Ende der Gruppen.

## Selbst entschieden
- Der Baustein für den Heimbahnhof wird kopiert statt aus der Mountainbike-Seite herausgelöst: die Mountainbike-Seite hat laufende Tests, das Zusammenführen kommt später.
- Die Anfahrt ohne Wohnort bleibt «Ab Zürich», wird aber ausgesprochen und lösbar gemacht.
- Selbst-erklärend geprüft: eine Zeile am Filter, ein Feld an der Zug-Karte, kein neuer Block über dem Inhalt; nichts ist schlechter geworden.
- Keine Datenänderung.

## Entscheide (eigene Datei `docs/decisions/skitour-weg-zur-route.md`)
- 18.12.2026: Noahs Wahl «Alle vier Pakete nacheinander».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Skitouren › Tourenvorschläge: der Reiter «Skitouren» bleibt hell, die Pfadzeile sagt «Skitouren»; unter dem Vorschlag des Tages steht «Filter».
2. Skitour planen: «Zug zum Start und zurück» fragt den Bahnhof (Feld, Vorschläge). Ohne Wohnort: Filter › Anfahrt zeigt den Hinweis mit «Wohnort setzen».
