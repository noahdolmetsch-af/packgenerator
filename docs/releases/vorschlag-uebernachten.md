# Tourvorschlag: Übernachten und mitnehmen

PR · 06.12.2026 · Auftrag: Noah «1-4» (Thread «Mehr schwere MTB-Touren», Seite eines Tourvorschlags)

## Was ist neu
- **Wo schlafen:** Hotels, Gasthäuser, Hostels, Ferienwohnungen, Campingplätze und Hütten (OpenStreetMap plus SAC-Hütten der App) bis 3 km um den Start, das Ziel und bei Touren über mehrere Tage um jedes Etappenende; je Zeile Art, Abstand, Telefon, Karte und ein Link zum Buchen (SAC-Hüttenreservation oder Suche bei Booking). Mehrtagestouren fragen sofort, Tagestouren nach «Übernachtung suchen».
- **Brunnen und Velo-Werkstätten** (die Karte der Tourseite) steht auch auf der Vorschlagsseite; was sie findet, kommt mit in die Tour.
- **Einkehr mitnehmen:** «Als Tour planen» schreibt die Einkehr-Orte und, bei 25 km oder mehr ohne Einkehr, «Nimm Essen und Wasser mit» in die Notiz der Tour.
- **Kurze Variante planbar:** «Als Tour planen» auch bei «Kurz, mit Einkehr»; die Tour hat die Route bis zur Einkehr und zurück. Ganze Tour und kurze Variante lassen sich getrennt planen.
- `tage.js`: Tagestouren aus Etappen merken, wo die Etappen enden (`cuts`).

- **Nächsten Bahnhof von zuhause suchen** (Noah 06.12. «Ja»): «Anreise mit dem Zug» zeigt mit einem gesetzten Wohnort den Knopf «Nächsten Bahnhof von zuhause suchen»; erst der Tipp schickt den Wohnort, auf etwa 100 m gerundet, an den öffentlichen Fahrplan (`transport.opendata.ch`), die drei nächsten Bahnhöfe erscheinen mit Abstand, ein Tipp macht einen zum Heimbahnhof. Der Text unter dem Knopf sagt das offen.

- **«Wo schlafen» ausgebaut** (Noah 06.12. «Mehr», «Campingplätze», «1, 2 und 5»): «Mehr (n weitere)» zeigt je fünf weitere Orte; «Bis 10 km suchen» fragt mit grösserem Umkreis nach; Chips «Alle», «Hotels und Zimmer», «Hütten», «Camping», «Biwaks» (nur die Arten, die es gibt) und «Nur offen an meinem Datum» (blendet nur aus, was OpenStreetMap als geschlossen führt; ohne Zeiten bleibt ein Ort); bei jedem Ort steht, wie weit er von der Strecke selbst liegt («25 m neben der Strecke», «1,6 km Umweg, 150 Hm hinauf»).

- **Camping und Biwak bringen Zelt und Schlafsack** (Noah 06.12. «5»): «Als Tour planen» fragt «Wo schläfst du?», vorbelegt mit der Art, die du bei «Wo schlafen» gewählt hast; die Antwort wird zur Nacht der Tour, und die Packliste bekommt Zelt und Schlafsack (rückgängig machbar).

## Was fällt weg oder rutscht tiefer
- nichts; «Wetter» rutscht um zwei Karten tiefer.

## Selbst entschieden
- «Essen und Wasser» steht in der Notiz der Tour. Zelt und Schlafsack kommen über den vorhandenen Kontext-Weg der Packliste, nur wenn du die Nacht wählst.
- Preise und freie Betten gibt es nicht (Daten, die Geld kosten); die App bucht nichts.
- Die Abfragen sind gratis (freie Overpass-Server, eine Anfrage pro Tour, 30 Tage gemerkt).

## Entscheide (eigene Datei `docs/decisions/vorschlag-uebernachten.md`)
- 06.12.2026: Noahs «1-4».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Tour über mehrere Tage öffnen: «Wo schlafen» zeigt Orte am Start, an den Etappenenden und am Ziel.
2. Bei einer Tagestour «Übernachtung suchen» tippen.
3. Ohne Heimbahnhof, mit gesetztem Wohnort: «Anreise mit dem Zug» › «Nächsten Bahnhof von zuhause suchen» tippen, einen Bahnhof wählen: die Verbindungen erscheinen.
4. Unter «Eine Einkehr unterwegs» bei «Kurz, mit Einkehr» «Als Tour planen»: die Tour hat die kurze Route, ihre Notiz nennt die Einkehr-Orte.
5. Bei «Wo schlafen» das Chip «Camping» wählen, dann bei einer Tour «Als Tour planen»: «Wo schläfst du?» steht auf «Biwak + Zelt»; nach «Tour anlegen» stehen Zelt und Schlafsack auf der Packliste.
