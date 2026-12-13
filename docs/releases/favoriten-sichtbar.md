# Favoriten besser sichtbar

Auftrag: Noah «favoriten (in der app, allgemein) besser sichtbar machen» (13.12.2026 07:03), Antworten «1-5a» (07:17) (Thread «Lieblingsinhalte besser sichtbar machen»)

Ein Thema, ein PR. Keine Datenänderung (liest `quickLinks.all` und `quickLinks.used.<Gerät>`).

## Was ist neu
- **Oft gebraucht** (`FavTop.svelte`, `sicht.js`): oben auf der Seite «Favoriten» die sechs Favoriten, die dieses Gerät am häufigsten öffnet, als Kacheln mit Symbol, Name und einer leisen Zeile. Mit zu wenig Nutzung heisst die Überschrift «Zuletzt gemerkt».
- **Chips nach Bereich mit Symbol** (`FavList.svelte`): Touren, Velos und Material, Woche … statt nur eigener Gruppen; die eigenen Gruppen stehen hinter dem Chip «Gruppen». Jede Zeile trägt das Symbol ihres Bereichs.
- **Seitenleiste** (`FavSide.svelte`): am Computer ein Block «Favoriten» mit den sechs meistgeöffneten unter den Orten, so viele Zeilen wie Platz ist.
- **Stern in der Kopfzeile** (`FavButton.svelte`): am Handy neben der Suche, öffnet ein Fenster mit den sechs und «Alle Favoriten ›».
- **Lebendige zweite Zeile** auf der Seite («In 5 Tagen · 12 von 20 gepackt», «Kette in 80 km», `livectx.js`).
- **«Ansehen»** in der Notiz nach einem Stern.
- Das Öffnen aus allen drei Orten zählt die Nutzung (`open.js`).

## Was fällt weg oder rutscht tiefer
- Weg: die Zeile «Favoriten» unter «Heute» in der Seitenleiste (der neue Block ersetzt sie).
- Tiefer: die Gruppen-Chips stehen hinter dem Chip «Gruppen».

## Selbst entschieden
- Prüfregel (Block 1): (1) Die Seite erklärt sich selbst: Oft gebraucht, dann alle, Chips mit Symbol. (2) Nichts überladen: kein neuer Block über dem Inhalt ausser den sechs Kacheln, die der Inhalt sind. (3) Nichts schlechter: alle Favoriten, Gruppen, ⋯-Menü und Bearbeiten sind noch da.
- Beim Bearbeiten (Stift) fehlen die Kacheln, damit nur die Liste sortiert wird.
- Die Kacheln am Handy stehen in einer Reihe, die zur Seite wischt (Handy-Dichte).
- Details und Gründe: `docs/decisions/favoriten-sichtbar.md`.

## Entscheide (eigene Datei `docs/decisions/favoriten-sichtbar.md`)
- 13.12.2026: «1-5a» (Seitenleiste und Stern in der Kopfzeile; Oft gebraucht oben; Chips nach Bereich; lebendige Zeile; Ansehen-Knopf).

## Stand im Plan (roadmap.md / vorhaben.md)
- Favoriten: dritte Runde nach «verlässlich» (06.12.). Offen: die Gruppe «Orte» aus dem Routenbuch, sobald deren Daten da sind.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Computer «Favoriten» öffnen: oben «Oft gebraucht» mit sechs Kacheln, darunter die Chips «Alle · Touren · Woche …»; ein Chip filtert. In der Seitenleiste steht auf jeder Seite der Block «Favoriten».
2. Am Handy oben den Stern neben der Suche tippen: ein Fenster mit sechs Favoriten und «Alle Favoriten ›».
3. Irgendwo einen Stern setzen: die Notiz hat «Ansehen», das zur Seite Favoriten führt.
