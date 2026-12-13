# Die Brunnen-Suche an der Strecke geht wieder

PR #<Nummer> · 13.12.2026 · Auftrag: Noah (Handy-Bild der Tourseite, 13.12. 19:10; Thread «Brunnen-Suche an der Strecke reparieren»)

## Was ist neu
- «Brunnen und Werkstätten suchen» (Karte «Brunnen und Velo-Werkstätten an der Strecke») fragt bei einer Strecke in der Schweiz zuerst den Schweizer Kartendienst (`overpass.osm.ch`), dann die drei Dienste der ganzen Welt. Vorher kam nur die Reihe der Welt-Dienste dran; sie sind oft ausgelastet, daher die Meldung «Der Kartendienst hat gerade nicht geantwortet».
- Ursache: `loadPois` in `src/lib/route/pois.js` gab keine Serverliste mit. Alle anderen Suchen (Einkehr, Unterkunft, Ortssuche, Live-Stopps, Neuland) benutzten schon `overpassUrls(punkte)`; nur diese Karte nicht.
- Prüfung von Hand aus der Cloud: derselbe Anfragetext (150 Punkte, 250 m) wurde vom Schweizer Dienst in etwa 3 Sekunden beantwortet; die Welt-Dienste lehnten ab (503 und 429).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Keine sichtbare Änderung am Aussehen: keine Bilder nötig. Der Fehlertext bleibt, wie er ist.
- Das Einklappen der Karte (wie «Wo schlafen») gehört dem Thread «Lange Seiten einklappen» und ist hier nicht angefasst.
- Selbsterklärend, nicht überladen, nichts schlechter: ja (keine neue Zeile, kein neuer Knopf).

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert (Reparatur)

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tour mit Strecke in der Schweiz öffnen (Touren, Tour antippen), zur Karte «Brunnen und Velo-Werkstätten an der Strecke» scrollen.
2. «Brunnen und Werkstätten suchen» tippen: nach wenigen Sekunden erscheint die Liste.
3. Internet ausschalten und die Tour neu öffnen: die Liste ist noch da.
