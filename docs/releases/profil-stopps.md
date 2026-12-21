# Stopps im Höhenprofil und auf der Karte

20.12.2026 · Auftrag: Noah 20.12.2026 «zudem sollen auch andere tourenplanungstools wie verpflegungsstopps etc damit gekoppelt sein» (Thread «Höhenprofil und Karte gemeinsam bewegen», Schritt 2 nach PR 2565)

## Was ist neu
- Planen › Strecke: geplante Einkehr- und Verpflegungsorte stehen als kleines Zeichen auf der Profillinie, Brunnen und Velo-Läden (nach «Brunnen und Werkstätten suchen») als Punkte am unteren Rand; auf der Karte darüber dieselben Orte als farbige Punkte.
- Fährst du im Profil nahe an einen Stopp, nennt die Zeile unter dem Profil ihn («Brunnen · Dorfbrunnen», «Einkehr · Gasthof (geplant)»), und auf der Karte bekommt er einen dunklen Ring.
- In «Brunnen und Velo-Werkstätten an der Strecke» zeigt das Zeichen vor einer Zeile den Ort im Profil und auf der Karte (Tipp holt die Karte ins Bild, die Maus über der Zeile zeigt ihn ohne Scrollen).
- Tourenvorschläge: die Orte von «Eine Einkehr unterwegs» stehen als Punkte im Profil, die Zeile nennt sie.

## Was fällt weg oder rutscht tiefer
- nichts. Das Zeichen vor einer Brunnen-Zeile war vorher nur Schmuck; jetzt ist es ein Knopf, die Zeile öffnet weiter OpenStreetMap.

## Selbst entschieden
- Siehe `docs/decisions/profil-stopps.md`.
- Seite erklärt sich selbst: ja, die Zeichen sind dieselben wie in der Liste darunter, der Name erscheint dort, wo schon km und Höhe stehen. Nichts überladen: Brunnen sind kleine Punkte am Rand, nur geplante Orte haben ein Zeichen auf der Linie. Nichts schlechter: ohne Stopps sieht alles aus wie vorher.

## Entscheide (eigene Datei `docs/decisions/profil-stopps.md`)
- 20.12.2026: geplante Orte als Zeichen, Brunnen als Punkte, eine Stelle `stopsOf`/`nearStop`.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Tour mit GPX, Planen › Strecke › «Brunnen und Werkstätten suchen»: Punkte unten im Profil und auf der Karte.
2. Maus über einen Punkt im Profil: die Zeile nennt den Brunnen, auf der Karte ein dunkler Ring.
3. Eine Tour aus den Tourenvorschlägen mit gewählter Einkehr: das Zeichen auf der Profillinie, die Zeile nennt «(geplant)».
