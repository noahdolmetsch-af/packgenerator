# Stern an Packliste und Tour, Suche mit Favoriten

29.11.2026 · Auftrag: Noah «b» (19:55) auf die Frage «Stern auch auf Packseite und bei Touren plus Suche nach Favoriten: a) später, b) jetzt lokal bauen» (Thread «Lieblingsinhalte besser sichtbar machen»)

- Noah wählte «jetzt lokal bauen». Nach der Regel «1 Thema = 1 PR» (Noah 29.11.2026 17:16) entsteht ein PR für das ganze Thema: Stern in der Kopfzeile der Tour, Zeile mit Zahl von heute an Tour-Favoriten, Favoriten und «Zuletzt geöffnet» in der leeren Suche.
- Der Stern an einem Seitentitel (`PinMarks.svelte`) findet auf dem Handy bei der Packseite und bei der Tour keinen freien Platz (Titel bricht um, der Stift steht daneben). Darum sitzt der Stern dort **fest in der Kopfzeile** (`FavStar.svelte`), rechts von «Tour-Pfad ›», 44 px gross; kein Menüpunkt in «…», keine Karte über dem Inhalt (Regel «Inhalt zuerst»). Wo ein solcher Stern steht, setzt das Overlay am Titel keinen zweiten.
- Im Schritt «Vorbereiten» ist die **Packliste** der Favorit (Adresse `#/pack?day`, Name «Packliste»), in jedem anderen Schritt die **Tour** (Adresse `#/tour/t:<id>`, Name der Tour). Auf der Seite einer Tour (auch Strava-Fahrten) steht der Stern neben dem «…».
- Ein Favorit rückt wie jeder Stern in die erste Gruppe (am Ende).
- Eine Favoriten-Tour sagt auf Heute leise, wann sie ist («In 5 Tagen», «Morgen», «Tag 2 von 3») und, wenn sie die nächste ist, wie viel gepackt ist; vorbei: keine Zeile.
- Suche vor dem Tippen: zuerst «Favoriten» (die ersten fünf, «Alle N ›» öffnet `#/quick`), dann «Zuletzt geöffnet» (stand vorher unter den Themen), dann Themen und «Das suchen viele». Ohne Favoriten fällt der Block weg.
