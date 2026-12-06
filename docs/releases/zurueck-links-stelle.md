# Zurück-Links und Orte behalten deine Stelle

06.12.2026 · Auftrag: Noah (Thread «Sichtbares Neuladen und Scroll-Sprünge beheben»): «beim navigieren in der app mit dem zurück soll der nutzer immer an derselben stelle landen, wo er war. momentan oft nur auf der seite, aber zuoberst»

## Was ist neu
- Der Link «‹ Zurück zu …» und die Schritte der Pfadzeile über dem Titel sind gewöhnliche Links; die Seite, die sie öffnen, begann bisher oben. Jetzt steht sie wieder an der Stelle, an der man war (`src/lib/nav/scrollmem.js`: ein Klick auf einen solchen Link wird kurz gemerkt, `arrivePage` stellt die Seite wie nach einem Schritt zurück).
- Der Zurück-Knopf des Browsers und das Wischen waren schon in Ordnung: geprüft auf allen 82 Seiten der Wächter-Liste am Handy (62 davon lang genug zum Scrollen), jede landete an der Stelle.
- Die Orte der Leiste unten und der Seitenleiste (Heute, Woche, Touren, Velos …) kommen an der Stelle zurück, an der du sie verlassen hast (Noah «1b»). Ein zweiter Tipp auf den Ort, der schon offen ist, springt nach oben.
- Wer die App direkt auf einer tiefen Seite öffnet und von dort weitergeht, kommt mit «Zurück» jetzt auch dorthin an die Stelle zurück (vorher oben; `src/lib/nav/eingang.js`).
- Ein neuer Link vorwärts (Menü, Karte) öffnet die Seite weiterhin oben.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Nichts Sichtbares geändert, nur wo die Seite nach einem Zurück-Link steht: keine Bilder.
- Noah hat «1b 2a 3a» gewählt: die Orte kommen zurück an die Stelle (dieser PR); Reiter, Filter, aufgeklappte Teile und das kurze Hervorheben der zuletzt geöffneten Karte sind eigene PRs danach.
- Ein Ort, den du nie verlassen hast, öffnet oben; ein zweiter Tipp auf den offenen Ort springt weich nach oben.

## Entscheide
- 06.12.2026: Zurück-Links der Pfadzeile = Schritt zurück (`docs/decisions/zurueck-links-stelle.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte
1. Auf Ich bis zur Mitte scrollen, «Was ist neu» öffnen, oben das erste Wort der Pfadzeile antippen: Ich steht wieder dort, wo du warst.
2. Dieselbe Seite über das Menü öffnen: sie beginnt oben.
3. Auf «Woche» bis zur Mitte scrollen, «Heute» in der Leiste unten antippen, dann «Woche»: sie steht wieder in der Mitte. Ein zweiter Tipp auf «Woche» bringt sie nach oben.
