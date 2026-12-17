# Runde für mich: Mit dem Zug hin, Velo heim

PR · 17.12.2026 · Auftrag: Noah «1 2 4 5» (Routenplanung ausbauen, Idee 4, Start am Bahnhof); Thread «Mehr schwere MTB-Touren»

## Was ist neu
- Dritter Start im Fenster «Runde für mich»: «Mit dem Zug hin, Velo heim». Die App sucht Bahnhöfe mit Namen rund um Zuhause (OpenStreetMap, einmal gefragt, 60 Tage auf dem Gerät gemerkt) und baut Schleifen, die am Bahnhof beginnen und an der Haustür enden.
- Jede Karte heisst «Ab <Bahnhof> nach Hause» und zeigt eine Zeile mit den nächsten Zügen vom Heimbahnhof zum Start (wenn der Heimbahnhof einmal gewählt ist; sonst ein Hinweis, wie man ihn wählt). Der Fahrplan bekommt nur die beiden Bahnhofsnamen.
- «Wohin?» (Gipfel) ist bei diesem Start ausgeblendet.

## Was fällt weg oder rutscht tiefer
- nichts. Ein dritter Knopf steht in der Reihe «Start».

## Selbst entschieden
- Siehe `docs/decisions/runde-bahnhof.md`.

## Entscheide (eigene Datei `docs/decisions/runde-bahnhof.md`)
- 16.12.2026: Noah «1 2 4 5».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tourenvorschläge › «Runde für mich» (Zuhause gesetzt).
2. Start «Mit dem Zug hin, Velo heim», «Runden bauen».
3. Die Karten heissen «Ab … nach Hause» und nennen den Zug zum Start.
