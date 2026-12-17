# Runde für mich: Mountainbike und Gipfel

PR · 16.12.2026 · Auftrag: Noah «1 2 4 5» (Routenplanung ausbauen, Idee 4); Thread «Mehr schwere MTB-Touren»

## Was ist neu
- «Wie fährst du?» im Fenster «Runde für mich»: Gravel oder Mountainbike. Am Anfang steht, was zum zuletzt gefahrenen Velo passt. Das Mountainbike fragt den Router nach Trails, auch der Reserve-Router (Valhalla «Mountain») bekommt die Fahrart.
- «Wohin?»: «Zu einem Gipfel» sucht Gipfel mit Namen rund um Zuhause (OpenStreetMap, einmal gefragt, 60 Tage auf dem Gerät gemerkt) und baut Schleifen, die neben dem Hinweg zum Gipfel führen und auf der anderen Seite zurück. Die höheren Gipfel kommen zuerst, aus einer Richtung höchstens zwei.
- Die Karte heisst dann «Gipfel Bachtel, 1115 m».

## Was fällt weg oder rutscht tiefer
- nichts. Zwei neue Reihen stehen über «Wie lang?».

## Selbst entschieden
- Siehe `docs/decisions/runde-mtb.md`.

## Entscheide (eigene Datei `docs/decisions/runde-mtb.md`)
- 16.12.2026: Noah «1 2 4 5».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung. «Start am Bahnhof (Zug hin, Velo heim)» folgt als eigenes Paket.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tourenvorschläge › «Runde für mich» (Zuhause gesetzt).
2. «Wie fährst du?» auf «Mountainbike», «Wohin?» auf «Zu einem Gipfel».
3. «Runden bauen»: die App sucht zuerst Gipfel und baut dann nacheinander; jede Karte trägt ihren Gipfel mit Höhe.
