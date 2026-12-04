# Skitouren-Vorschläge, genauer

PR #<Nummer> · 04.12.2026 · Auftrag: Noah «1b 2a 3a 4a 5a» (Thread «Skitouren-Vorschläge inspirierend ausbauen»)

## Was ist neu
- **Karte der Vorschläge** (`#/trips/vorschlaege/ski`, unter den Gruppen, geschlossen): jede Route der Route des Tages und der Gruppen als Pin auf der Winterkarte von swisstopo, mit deinem Wohnort. Ein Tipp auf einen Pin zeigt Name, Link «Zur Route» und zeichnet die Linie der Route. Leaflet lädt erst beim Öffnen (`src/lib/skivorschlaege/SkiKarte.svelte`). Den Filter nach Kanton gab es schon.
- **Am Berg** (Routenseite): Höhe von Start und Gipfel, Richtung des Aufstiegs (Start bis Gipfel) und des letzten Stücks zum Gipfel, wo die Nullgradgrenze im Vergleich zur Route liegt (über dem Gipfel, zwischen Start und Gipfel, unter dem Start) und die Schneehöhe des Wettermodells (Open-Meteo, mittags, auf der Höhe des Rasterfelds). Nur Zahlen und Tatsachen.
- **In deinem Tempo** (Route des Tages und Routenseite): aus den letzten bis zu acht Skitouren mit Aufstieg und Zeit in Bewegung (ab zwei Touren, mindestens 300 m und eine Stunde) die Minuten pro 100 m, hochgerechnet auf die Route, rauf und runter. Der SAC-Wert bleibt daneben und gilt nur für den Aufstieg.
- **Deine Zahlen der letzten Tage** (Routenseite): Bereitschaft heute (aus «Form und Erholung»), Zeit in Bewegung der letzten 7 Tage, Tage seit der letzten Einheit ab 30 Minuten. Dazu der Satz, dass das keine Aussage ist, ob die Tour zu dir passt.
- **Anfahrt** bleibt eine Schätzung (Noah «1b»), rechnet aber für einen Start hoch im Tal etwas mehr Zeit (1,2 Minuten pro 100 m über 900 m mit dem Auto, 0,6 mit dem öV).

## Was fällt weg oder rutscht tiefer
- nichts. Die Seite wächst am Ende (Karte, Routenseite), oben bleibt alles wie es war.

## Selbst entschieden
- **Schneehöhe vom Wettermodell statt Messstation:** der SLF-Dienst ist aus der Testumgebung nicht erreichbar und nicht prüfbar; Open-Meteo liefert die modellierte Schneehöhe ohne weitere Anfrage. Im Text steht ausdrücklich «Wettermodell … keine Messung». Messstationen können später dazukommen.
- **Richtung statt Hangausrichtung:** die Routendaten enthalten keine Höhen je Punkt. «Richtung des Aufstiegs» ist die Laufrichtung der Route, nicht die Exposition des Hangs; Neigung und Ausrichtung bleiben bei der swisstopo-Karte (Link). Der Text sagt es.
- **Tempo als Zeit in Bewegung, rauf und runter:** die erfasste Zeit einer Tour umfasst Auf- und Abstieg, der SAC-Wert nur den Aufstieg. Darum wird nicht verglichen, sondern eine eigene Gesamtzeit gerechnet und das so benannt.
- **Karte als geschlossener Kasten unter den Gruppen** (Content first, nichts neu oben), mit den Pins der gezeigten Vorschläge, nicht aller 2’400 Routen.
- Kein neues Wort in `docs/namen.md`; «Am Berg» und «Deine Zahlen der letzten Tage» sind Abschnittstitel der Routenseite.

## Entscheide (eigene Datei `docs/decisions/skitouren-genauer.md`)
- 04.12.2026: Noah «1b 2a 3a 4a 5a» (Anfahrt bleibt Schätzung; eigenes Tempo; Zahlen der Form daneben; Zahlen am Berg; Karte)

## Stand im Plan (roadmap.md / vorhaben.md)
- Skitouren ausbauen: Vorschläge genauer; der Rest des Skitouren-Bereichs liegt im Paket «Touren/Velo».

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Skitouren › «Tourenvorschläge» öffnen, ganz nach unten: «Karte der Vorschläge» aufklappen, Pins sehen, einen antippen, «Zur Route».
2. Eine Route öffnen: der Kasten «Am Berg» nennt Richtung, Nullgradgrenze und Schneehöhe; darunter «Deine Zahlen der letzten Tage».
3. Hast du zwei Skitouren mit Aufstieg und Zeit erfasst, steht bei der Route des Tages «In deinem Tempo etwa …».
