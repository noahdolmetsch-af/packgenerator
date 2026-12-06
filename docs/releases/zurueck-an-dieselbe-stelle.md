# Zurück an dieselbe Stelle

06.12.2026 · Auftrag: Noah «1b 2a 3a» (Thread «Sichtbares Neuladen und Scroll-Sprünge beheben»): «beim navigieren in der app mit dem zurück soll der nutzer immer an derselben stelle landen, wo er war. momentan oft nur auf der seite, aber zuoberst»

## Was ist neu
- **Links und Orte:** Der Link «‹ Zurück zu …» und die Schritte der Pfadzeile, die Orte der Leiste unten und der Seitenleiste (Heute, Woche, Touren, Velos …) bringen dich an die Stelle, an der du die Seite verlassen hast (`src/lib/nav/scrollmem.js`). Ein zweiter Tipp auf den Ort, der schon offen ist, springt nach oben. Der Zurück-Knopf des Browsers war schon in Ordnung (geprüft auf allen 82 Seiten der Wächter-Liste am Handy).
- **Direkt geöffnete Seite:** Wer die App direkt auf einer tiefen Seite öffnet und von dort weitergeht, kommt mit «Zurück» jetzt auch dorthin an die Stelle zurück (vorher oben; `src/lib/nav/eingang.js`).
- **Aufgeklappte Teile:** Ein Teil, den du aufgeklappt hast (zum Beispiel «Mehr» auf Ich), ist nach «Zurück» noch offen (`src/lib/nav/uimem.js`, nur dieses Gerät, nur Sitzung).
- **Aufleuchten:** Der Link oder die Karte, die du zuletzt geöffnet hattest, leuchtet nach «Zurück» 2,4 Sekunden kurz auf (der Ring von «Link auf den Abschnitt», ohne zu scrollen).
- Ein neuer Link vorwärts (Menü, Karte) öffnet die Seite weiterhin oben und leuchtet nichts auf.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Menüs, Fenster und die Leisten werden nicht gemerkt und leuchten nicht: ein Menü, das eine Seite geöffnet hat, soll nicht wieder aufspringen.
- Reiter und Filter, die in der Adresse stehen, kamen schon mit der Adresse zurück; Filter nur im Seitenzustand sind nicht allgemein gemerkt (geht Seite für Seite, Folgeschritt).
- Gemerkt wird nur auf diesem Gerät und nur für die Sitzung (Sitzungsspeicher, Art «ansicht»), nicht im Backup.
- Selbstprüfung (Vision): erklärt sich selbst, nichts überladen (ein Ring, danach nichts), nichts schlechter (nichts wird bewegt oder verdeckt).
- Bilder zum Aufleuchten (Handy 390, Computer 1440) liegen im Projekt-Thread.

## Entscheide
- 06.12.2026: Zurück-Links, Orte, aufgeklappte Teile und Aufleuchten (`docs/decisions/zurueck-an-dieselbe-stelle.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte
1. Auf Ich bis zur Mitte scrollen, «Was ist neu» öffnen, oben das erste Wort der Pfadzeile antippen: Ich steht wieder dort, wo du warst.
2. Auf «Woche» bis zur Mitte scrollen, «Heute» in der Leiste unten antippen, dann «Woche»: sie steht wieder in der Mitte; ein zweiter Tipp auf «Woche» bringt sie nach oben.
3. Auf Ich «Mehr» aufklappen, «Was mir gut tut» antippen, «Zurück»: «Mehr» ist noch offen und der Link leuchtet kurz.
4. Dieselbe Seite über das Menü öffnen: sie beginnt oben, nichts leuchtet.
