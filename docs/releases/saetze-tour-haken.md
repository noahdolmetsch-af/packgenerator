# Tour sagen, Haken sagen

PR (Nummer folgt) · 10.12.2026 · Auftrag: Noah «1 alle 4 ideen jetzt, 2a» (Thread «KI-Ideen: Umsetzung prüfen»), Ideen 3 und 2

## Was ist neu
- Die Suche liest einen freien Satz über eine Tour: «3 Tage Bikepacking im Engadin, Regen angesagt» öffnet «Hilf mir planen» mit Sportart, Tagen, Ort (als Name), Starttag und Regen schon ausgefüllt. «Neue Tour» legt dann die Regenteile dazu und lässt die Vorhersage deine Wahl nicht überschreiben. Auch «Plane mir 2 Tage Skitour im Wallis» setzt jetzt die Sportart.
- Die Suche liest einen Satz mit Minuten als Haken: «30 Min Gym, danach Sauna und Kaltwasser» macht je einen Haken der eigenen Aktivitäten, mit den Minuten, wo sie gesagt wurden («gestern …» zählt für gestern). Ein Teil ohne passende Aktivität steht als «nicht verstanden» da. Ein Rückgängig nimmt alle Haken zurück.
- Beides läuft mit festen Regeln auf dem Gerät (`src/lib/suche/satztour.js`, `satztick.js`): gratis, ohne Internet, ohne KI, nichts verlässt das Handy.

## Was fällt weg oder rutscht tiefer
- nichts. Ein einzelnes Wort wie «Sauna» bleibt eine Suche; ein Satz wird nur dann zum Haken, wenn Minuten oder «heute»/«gestern»/«habe» darin stehen.

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter: Es gibt keinen neuen Block auf einer Seite; die Sätze erscheinen nur in der Zeile «Jetzt erledigen» unter dem Suchfeld, wie die bisherigen Sätze. Die Beispielsätze stehen in der Beschreibung von Ich › Suche (der Beispiel-Knopf bleibt bei den drei, die die Prüfung verlangt).
- Der Satz über eine Tour öffnet wie bisher «Hilf mir planen» zum Prüfen (nicht gleich «Neue Tour»), damit Nacht und Velo noch gewählt werden.
- Haken über die Suche rufen nicht das grosse Abhaken-Fenster mit Meldung, Stern-Fenster und Erinnerungsfrage auf; neue Sterne werden still vergeben und mit zurückgenommen (die Meldung kommt aus der Zeile der Suche).
- Pausierte Aktivitäten werden nicht angeboten. Hat eine Aktivität mehrere Teilziele, zählt der Haken ohne Teilziel.
- Fertig-Regel: keine neue Funktion mit eigener Seite, deshalb kein Eintrag in `features.js` und keine neue «Gut zu wissen»-Seite; `docs/app-stand.md` (Sprachsuche) ist ergänzt.

## Entscheide (eigene Datei `docs/decisions/ki-saetze.md`)
- 10.12.2026: Regeln zuerst, Modell im Gerät nur Reserve (Noah «2a»); Gemini nur mit Haken (Noah «b»), kommt im zweiten PR.

## Stand im Plan (roadmap.md / vorhaben.md)
- KI-Ideen: 3 und 2 gebaut (PR 1); 1 und Gemini-mit-Haken folgen als PR 2; Idee 4 (Wochenbrief) läuft ausserhalb der App.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Suchfeld oben, «3 Tage Bikepacking im Engadin, Regen angesagt» tippen: unter «Jetzt erledigen» steht der Plan; antippen: «Hilf mir planen» zeigt 3 Tage, Bikepacking, «Engadin» und «Du hast Regen gesagt».
2. «Die Tour anlegen»: in «Neue Tour» ist «Regen» gewählt.
3. «30 Min Gym und Sauna» tippen (mit zwei Aktivitäten dieser Namen): «Heute abhaken: Gym 30 Min · Sauna»; antippen: beide haben einen Haken; «Rückgängig» nimmt beide weg.
