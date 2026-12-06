# Zurück-Links behalten deine Stelle

06.12.2026 · Auftrag: Noah (Thread «Sichtbares Neuladen und Scroll-Sprünge beheben»): «beim navigieren in der app mit dem zurück soll der nutzer immer an derselben stelle landen, wo er war. momentan oft nur auf der seite, aber zuoberst»

## Was ist neu
- Der Link «‹ Zurück zu …» und die Schritte der Pfadzeile über dem Titel sind gewöhnliche Links; die Seite, die sie öffnen, begann bisher oben. Jetzt steht sie wieder an der Stelle, an der man war (`src/lib/nav/scrollmem.js`: ein Klick auf einen solchen Link wird kurz gemerkt, `arrivePage` stellt die Seite wie nach einem Schritt zurück).
- Der Zurück-Knopf des Browsers und das Wischen waren schon in Ordnung: geprüft auf allen 82 Seiten der Wächter-Liste am Handy (62 davon lang genug zum Scrollen), jede landete an der Stelle.
- Ein neuer Link vorwärts (Menü, Karte, Leiste unten) öffnet die Seite weiterhin oben.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Nichts Sichtbares geändert, nur wo die Seite nach einem Zurück-Link steht: keine Bilder.
- Nur die Zurück-Links der Pfadzeile zählen. Die Leiste unten und die Seitenleiste öffnen Orte weiterhin oben (ein Ort ist ein Neuanfang, ein Zurück-Link ein Schritt zurück).
- Weitere Wünsche aus Noahs Frage «was ist die beste Lösung» (Reiter und Filter mitmerken, die zuletzt geöffnete Karte kurz markieren) stehen als Vorschlag an Noah, nicht in diesem PR.

## Entscheide
- 06.12.2026: Zurück-Links der Pfadzeile = Schritt zurück (`docs/decisions/zurueck-links-stelle.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte
1. Auf Ich bis zur Mitte scrollen, «Was ist neu» öffnen, oben das erste Wort der Pfadzeile antippen: Ich steht wieder dort, wo du warst.
2. Dieselbe Seite über das Menü öffnen: sie beginnt oben.
