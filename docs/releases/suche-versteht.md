# Die Suche versteht Sätze

PR #<Nummer> · 19.12.2026 · Auftrag: Noah «1b 2b 3a 4b 5a» (Thread «Suche verbessern und mit KI verknüpfen»)

## Was ist neu
- **Sätze und Alltagswörter:** Findet ein Satz Wort für Wort nichts, sucht die Suche ohne kleine Wörter («wie», «ich», «eine»), mit Wortstämmen, Alltags- und Schweizer Wörtern (pneu → Reifen, znüni → Verpflegung, müde → Erholung) und zusammengesetzten Verben («Wie lade ich eine Route hoch?» → «hochladen route»). Eine leise Zeile «Gesucht nach: «…»» sagt, welche Wörter zählten (`src/lib/suche/verstehen.js`; angeschlossen in `search.js`, `features.js`, `kisuche/smart.js`, `clear/help.js`).
- **Ähnliche Treffer** (Noah «2b»): Findet eine Suche mit zwei oder mehr Wörtern weniger als drei Treffer, stehen bis zu drei Funktionen darunter, die zu einem Teil der Wörter passen, mit «passt zu n deiner m Wörter».
- **Neue Antworten der App:** «Welches Velo hat am meisten km?», «Was ist meine längste Tour?», «Wie schwer ist mein Gepäck?», «Bin ich müde?» / «Soll ich heute trainieren?» (Körperwerte der letzten 7 Tage gegen die 4 Wochen davor, nur Beobachtung, aus `zahlenfragen.js` und den gemeinsamen Stellen) und «Wie war meine Woche?».
- **Falsche Karten weg:** «Schlafsack»/«schlafsak» öffnet keine Schlaf-Karte mehr, «pneu» keine Verschleiss-Karte (wegen «neu»), «Regenjacke einpacken bei Regen» keine Packen-Karte, «Welche Pässe war ich?» keine Monatszahlen.
- **Suche nach Bedeutung** (Noah «3a»): Schalter unter Ich › Suche, aus. Eingeschaltet lädt die App einmal ein kleines Modell (`Xenova/multilingual-e5-small`, etwa 120 MB, gratis) ins Gerät; danach zeigt die Suche bei wenigen Treffern «Passt von der Bedeutung her» mit bis zu drei Funktionen. «Von diesem Gerät entfernen» löscht Modell und Zahlen.
- **In Worten erklären** (Noah «4b»): unter den Treffern einer Suche mit zwei oder mehr Wörtern ein Knopf, der die KI im Gerät das Gefundene in zwei, drei Sätzen zusammenfassen lässt. Nur wenn die KI im Gerät geladen ist, nur auf Tipp; Schalter unter Ich › Suche.
- **Fragen ohne Antwort** (Noah «5a»): unter Ich › Suche eine leise Zeile mit den bis zu drei häufigsten Fragen der letzten 30 Tage, die keine Antwort hatten, und «Alle offenen Fragen ›». Eine Frage in der Suche, die gar nichts findet, kommt nach 4 Sekunden ohne Tippen in dieselbe Liste wie im Assistenten.

## Was fällt weg oder rutscht tiefer
- «Als neues Teil anlegen» fehlt, wenn die Suche zwei oder mehr kleine Wörter weggelassen hat (ein Satz ist kein Teilname).
- Sonst nichts.

## Selbst entschieden
- Die Begriffe greifen nur, wenn die genaue Suche nichts findet oder Füllwörter drin sind: Stichwörter suchen wie bisher.
- Grenze der Suche nach Bedeutung (0.83 und höchstens 0.03 hinter dem besten Treffer) ist nach der Skala des Modells gesetzt und nicht im Container gemessen: Hugging Face und jsdelivr sind von hier aus nicht erreichbar. Grösse «etwa 120 MB» ist geschätzt; die Karte zeigt nach dem Laden die echte Grösse.
- Die Suche nach Bedeutung kennt nur Funktionen (Seiten und Werkzeuge), nicht deine eigenen Sachen: so muss nichts Privates durch das Modell, und die Zahlen bleiben klein.
- «In Worten erklären» ist eingeschaltet (es ist nur ein Knopf und erscheint erst, wenn die KI im Gerät geladen ist).
- Fragen ohne Antwort aus der Suche gehen in die Liste des Assistenten, damit es eine Liste bleibt.
- Selbsterklärend, nichts überladen, nichts schlechter: die neuen Blöcke erscheinen nur, wenn die Suche sonst wenig findet; die Karte unter Ich › Suche hat einen Satz Erklärung und zwei Schalter.

## Entscheide (eigene Datei `docs/decisions/suche-versteht.md`)
- 19.12.2026: Noah «1b 2b 3a 4b 5a» (Umbau in einem Stück, ähnliche Treffer, Schalter + Laden auf Tipp, «In Worten erklären», Zeile Fragen ohne Antwort).

## Stand im Plan (roadmap.md / vorhaben.md)
- Auffindbarkeit: die Suche findet Sätze und Alltagswörter; Bedeutungs-Suche als Angebot.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Suche oben: «wie lade ich eine route hoch» tippen. Die Funktion für Routen steht da, darunter «Gesucht nach: «hochladen route»».
2. «Welches Velo hat am meisten km?» und «Bin ich müde?» fragen: die App antwortet aus deinen Daten.
3. «schlafsack» tippen: keine Schlaf-Karte, das Material steht da.
4. Ich › Suche öffnen: Karte «Versteht mehr». «Suche nach Bedeutung» einschalten (im WLAN): Fortschritt, dann «Geladen, … MB». Danach «ich bin kaputt» suchen: «Passt von der Bedeutung her» zeigt Form und Erholung.
5. Mit geladener KI im Gerät «regen jacke packen» suchen: «In Worten erklären» antippen.
