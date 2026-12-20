# Stopps im Höhenprofil und auf der Karte (Schritt 2 von «Höhenprofil und Karte gemeinsam bewegen»)

Auftrag: Noah 20.12.2026, Thread «Höhenprofil und Karte gemeinsam bewegen»: «zudem sollen auch andere tourenplanungstools wie verpflegungsstopps etc damit gekoppelt sein».

## Entscheide
- 20.12.2026 (selbst entschieden): Auf «Planen › Strecke» stehen die geplanten Orte (Feld `planned` in den gemeinsamen Orten der Tour, `src/lib/orte/strecke.js`: «Wo willst du einkehren?», Verpflegungsplan) als kleines Zeichen auf der Profillinie, die Brunnen und Velo-Läden der Suche (`src/lib/route/pois.js`) als Punkte am unteren Rand. So bleibt das Profil ruhig, auch bei vielen Brunnen. Ein geplanter Ort, den die Suche auch fand, steht nur einmal.
- 20.12.2026 (selbst entschieden): Ist der Cursor im Profil nahe bei einem Stopp (höchstens 1,2 % des sichtbaren Stücks, mindestens 150 m), nennt die Zeile unter dem Profil ihn und er bekommt auf der Karte einen dunklen Ring. Eine Stelle: `nearStop` und `stopsOf` in `src/lib/map/profilkarte.js`.
- 20.12.2026 (selbst entschieden): In «Brunnen und Velo-Werkstätten an der Strecke» ist das Zeichen vor jeder Zeile ein Knopf: Tipp zeigt den Ort im Profil und auf der Karte und holt die Karte ins Bild; die Maus über einer Zeile zeigt ihn ohne Scrollen. Die Zeile selbst öffnet weiter OpenStreetMap.
- 20.12.2026 (abgestimmt mit dem Einkehr-Thread): Die Tourenvorschläge geben die Orte von «Eine Einkehr unterwegs» (`foodStops`) nur lesend als Punkte ins Profil; `Einkehr.svelte` und `einkehr.js` bleiben unberührt. Ihre Karte (`spur/TourMap.svelte`, Etappen-Thread) zeigt die Orte schon als Quadrate und bekommt keinen Ring.
- Nicht in diesem Schritt: die Live-Karte (sie zeigt die Orte schon, ihr Profil bekommt die Stopps später, wenn Noah es will) und die grosse Karte (`KarteGross.svelte`, Etappen-Thread).
