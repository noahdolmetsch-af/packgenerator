# Die App fragt die Kartendienste höflicher

**Was sich ändert:** `src/lib/route/serverpause.js` merkt sich (auf dem Gerät, auch nach dem Neuladen), wenn ein Overpass-Server um Geduld bittet («wait 10 seconds», «blocked for 17 hours», Retry-After), und `askOverpass` fragt ihn bis dahin nicht mehr (gilt für alle Suchen, die `fetchOverpass` nutzen). Die Brunnen-Suche hört nach zwei Stücken hintereinander ohne Antwort (alle Server ausgelastet) auf und zählt den Rest als «ohne Antwort»; beim nächsten Öffnen fragt sie nochmals. Haben alle Server um Geduld gebeten, sagt die Karte, bis wann.

**Befund (Live-Test 28.12.2026, Noah «nochmals testen»):** overpass.private.coffee: «Your address is blocked for 17 hours because it kept breaking the fair use limits (retrying right after busy answers)», overpass.kumi.systems: «too busy … wait 10 seconds», overpass-api.de: Verbindungsabbruch. Die Brunnen-Suche fragte bei einer langen Tour 19 Stücke je bei allen drei Servern direkt nacheinander, genau das Muster, das gesperrt wird.

**Was fällt weg:** nichts.

**Selbst entschieden:** Wartezeiten unter 30 Sekunden werden nicht gespeichert (das nächste Stück kommt ohnehin später); höchstens 24 Stunden. Kein weiterer Server (kein weiterer freier, hier prüfbarer). Gespeichert in localStorage (`route.serverpause`, Art «laufend» in `sync/geraet.js`), nicht in der Datenbank: betrifft nur dieses Gerät. Seite erklärt sich selbst, nichts überladen, nichts schlechter.

**Prüfschritte:** siehe `src/lib/news/kartendienst-hoeflich.js`.
