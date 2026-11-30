# Favoriten bei Packliste, Tour und in der Suche

PR #1904 · 29.11.2026 · Auftrag: Noah «b» («jetzt lokal bauen», Thread «Lieblingsinhalte besser sichtbar machen»)

Ein Thema, ein PR (Noah 29.11.2026 17:16): der Stern an Packliste und Tour, die Zeile an Tour-Favoriten und die Suche mit Favoriten.

## Was ist neu
- **Stern in der Kopfzeile einer Tour** (`src/lib/quick/FavStar.svelte`, eingebaut in `src/lib/trip/TripBand.svelte`): rechts von «Tour-Pfad ›», 44 px gross, in allen Schritten der Tour. Im Schritt «Vorbereiten» macht er die **Packliste** (`#/pack?day`) zum Favoriten, in jedem anderen Schritt die **Tour** (`#/tour/t:<id>`). Ein zweiter Tipp nimmt ihn heraus; beides mit Rückgängig. Auf der Seite einer Tour (`src/pages/Tour.svelte`, auch Strava-Fahrten) steht derselbe Stern neben dem «…». Wo ein solcher Stern steht, setzt das Overlay am Titel (`PinMarks.svelte`) keinen zweiten.
- **Zeile an Tour-Favoriten** (`tourLine` in `src/lib/quick/favlive.js`): auf Heute sagt der Chip leise, wann die Tour ist («In 5 Tagen», «Morgen», «Tag 2 von 3») und, wenn sie die nächste ist, wie viel gepackt ist («In 5 Tagen · 12 von 20 gepackt»). Vorbei oder unbekannt: keine Zeile. Der Chip trägt das Kompass-Symbol (`favcards.js`).
- **Suche vor dem Tippen** (`src/lib/nav/Search.svelte`): zuerst «Favoriten» (die ersten fünf wie auf Heute, ein Tipp öffnet, «Alle N ›» öffnet `#/quick`), dann «Zuletzt geöffnet» (stand vorher unter den Themen und «Das suchen viele»), danach die Themen. Ohne Favoriten fällt der Block weg.

## Was fällt weg oder rutscht tiefer
- «Zuletzt geöffnet» in der leeren Suche rutscht von unter den Themen nach oben (unter «Favoriten»); die Themen und «Das suchen viele» rutschen eine Stelle tiefer.
- Sonst nichts: kein neuer Block über dem Inhalt einer Seite.

## Selbst entschieden
- Der Stern sitzt fest in der Kopfzeile statt im «…»-Menü (die frühere Idee): ein Menüpunkt wäre auf dem Handy versteckt, und die Kopfzeile hat dort rechts von «Tour-Pfad ›» Platz (44 × 44 px, Wächter bleibt grün). Der Stern steht nur dort, wo der Titelstern keinen Platz findet; sonst bleibt alles wie bisher.
- In den Schritten «Planen», «Unterwegs», «Danach» und «Auswertung» ist die Tour der Favorit, nicht der Schritt: eine Tour hat eine Adresse, die Tour-Schritte teilen sich das Seitenkleid, und «Packliste» ist der einzige Schritt, den man oft allein öffnet.
- Ein neuer Favorit rückt in die erste Gruppe, am Ende (wie jeder Stern am Titel).
- Heute sagt nur bei der nächsten Tour, wie viel gepackt ist; für spätere Touren fehlt die Zahl in der Zeile, weil Heute die Packliste nur der nächsten Tour kennt.
- Fertig-Regel: Seite, Absprung, «Gut zu wissen» und Leerzustand sind die der Favoriten (kein neues Feature, keine neue Seite); die Zeile «Favoriten» in `docs/app-stand.md` ist ergänzt.

## Backup
- Keine Änderung an Daten: ein Favorit ist ein Eintrag in der bestehenden Einstellung `quickLinks.phone` / `quickLinks.computer` (Ansicht mit Adresse und Name, wie jeder Stern am Titel). Kein Dexie-Schema, kein `api/`.

## Entscheide (eigene Datei `docs/decisions/favoriten-stern-tour-suche.md`)
- 29.11.2026: Stern in der Kopfzeile statt im Menü; Packliste im Schritt «Vorbereiten», sonst die Tour; Suche mit Favoriten und «Zuletzt geöffnet» zuerst.

## Stand im Plan (roadmap.md / vorhaben.md)
- Favoriten: Stern an Packseite am Handy, Stern an Tour und Schritt 4 «Suche» sind damit erledigt. Weiter offen: nichts aus Noahs Konzept «1-5a».

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Tour im Schritt «Vorbereiten» öffnen, den Stern rechts von «Tour-Pfad ›» tippen: die Meldung nennt die Packliste, auf Heute steht sie in der Favoriten-Zeile mit «x von y gepackt».
2. Dieselbe Tour bei «Auswertung» öffnen, den Stern tippen: die Tour ist ein Favorit, auf Heute steht der Chip mit «In n Tagen». Der Stern nochmals: weg, «Rückgängig» holt ihn zurück.
3. Die Lupe oben tippen, ohne etwas zu schreiben: «Favoriten» stehen zuerst, dann «Zuletzt geöffnet», dann die Themen.
