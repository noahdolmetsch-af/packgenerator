# Brunnen-Suche sagt, wie viel der Strecke ohne Antwort blieb

**Was sich ändert:** Antworten die Kartendienste (Overpass) nur für einen Teil einer langen Tour, steht unter der Brunnen-Liste jetzt «Für 276 von 291 km der Strecke hat der Kartendienst nicht geantwortet: Dort können Orte fehlen. Die App fragt beim nächsten Öffnen der Tour nochmals.» Ist dabei noch nichts gefunden, heisst die Zeile oben «Bis jetzt nichts gefunden …» statt «Nichts gefunden …».

**Befund (zweiter Live-Test mit Noahs Daten, 21.12.2026, nach PR 2593):** Auf La Gloria (291 km, ausserhalb der Schweiz) bekamen 18 von 19 Stücken keine Antwort. Die zwei Ausweich-Server antworteten mit «runtime error: … /opt/osm/db … No such file» (ihre Datenbank fehlt), der Hauptserver mit 502, 429 oder Verbindungsabbruch. Die Karte sagte trotzdem «Nichts gefunden» und «für einen Teil der Strecke», was nicht stimmte.

**Was fällt weg:** nichts.

**Selbst entschieden:** Die km ohne Antwort werden aus dem Anteil der Stücke geschätzt (Stücke sind gleich lang). Keine weiteren Server: Es gibt keinen weiteren freien Overpass-Server, den die App ohne Kosten nutzen kann und der sich hier prüfen liess. Seite erklärt sich selbst, nichts überladen (eine Zeile wie vorher), nichts schlechter.

**Prüfschritte:** siehe `src/lib/news/brunnen-luecke-km.js`.
