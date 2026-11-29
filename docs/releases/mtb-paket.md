# MTB-Paket: Technik, Als Tour planen, Fahrplan

PR folgt · 29.11.2026 · Auftrag: Noah 29.11.2026 17:24 «1-5a», Thread «Mehr schwere MTB-Touren».

## Was ist neu
- **Technik entlang der Tour:** Unter dem Untergrund-Streifen der Tourseite steht ein Streifen mit der Technik laut OpenStreetMap: S0/S1, S2, S3 und schwerer, dazu Stellen zum Tragen oder Schieben (Treppen, «bicycle=dismount») mit km-Angabe. Er sagt immer «eingetragen für X % der Strecke, nur dort, wo es jemand eingetragen hat». Eine Frage an Overpass beim Öffnen der Tour, einen Monat gemerkt; bei Ausfall gibt es «Nochmal fragen».
- **Als Tour planen:** Der Knopf steht auf der Tourseite (am Handy fest unten) und auf jeder Karte. Er öffnet das Fenster «Tour planen» mit dem Namen, dem besten Wettertag der nächsten Tage als Start, den Tagen und dem Velo und legt beim Speichern eine Tour mit Strecke, Höhenprofil und Packliste an. Eine schon geplante Tour öffnet sich statt doppelt angelegt zu werden.
- **Anreise mit dem Zug:** Man wählt einmal den Heimbahnhof. Jede Tour zeigt dann die echten Verbindungen hin (ab 07:00) und zurück (nach der Fahrzeit) für den Tag mit dem besten Wetter. Die Zeile «Reise» in «Warum dieser Vorschlag?» nimmt die echten Minuten statt der Luftlinien-Schätzung. Verschickt werden nur Haltestellennamen, nie Koordinaten.
- **Grundlage für Touren aus OpenStreetMap:** Die Bauskripte und Anzeigeteile sind da (Kondition «geschätzt», Quelle «OpenStreetMap»). Welche Touren dazukommen, steht in der Entscheidung unten.

## Was fällt weg oder rutscht tiefer
- Am Handy ist der feste Knopf unten jetzt «Als Tour planen»; «Als Traum merken» steht daneben in der Aktionsreihe der Tour (nicht mehr als Hauptknopf). Auf den Karten steht «Als Tour planen» als Hauptknopf, «Als Traum merken» liegt im «…»-Menü der Karte.
- Die Luftlinien-Schätzung der Anreise zeigt sich nur noch, solange noch kein Heimbahnhof gewählt ist oder der Fahrplan nicht antwortet.

## Selbst entschieden
- Die Haltestelle jeder Tour wurde einmal beim Bauen aus der nächsten Haltestelle bestimmt (Zug bis 1,5 km, sonst die nächste Haltestelle, auch Bus oder Bahn). So verlässt nie eine Koordinate das Gerät.
- Rückfahrt: gefragt wird für die Zeit «erste Ankunft plus Fahrzeit plus 30 Minuten», auf eine Viertelstunde aufgerundet, höchstens 21:00.
- Kondition-Schätzung der OpenStreetMap-Touren: Länge plus ein Kilometer je 100 m Anstieg; unter 32 leicht, unter 48 mittel, sonst schwer (an den amtlichen Etappen geeicht).
- Es gibt schon einen Fahrplan in «Neue Gemeinden» (`src/lib/neuland/fahrplan.js`); der schickt Koordinaten. Für die Tourenvorschläge entstand wegen Noahs Entscheid «nur Namen» ein eigenes kleines Modul; zusammenlegen kann man später.
- Fertig-Regel: keine neue Seite, deshalb kein neuer Eintrag in `features.js`; Absprung, Inhalt und Leerzustand liegen in der bestehenden Seite (jeder neue Teil hat einen Leer- und Fehlerzustand).

## Entscheide (eigene Datei `docs/decisions/mtb-paket.md`)
- 29.11.2026: Noahs Antworten «1-5a» und die Regel «ein Thema, ein PR».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
