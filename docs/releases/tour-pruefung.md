# Tour-Prüfung: Strecke, Taschen, Licht und Verpflegung für eine lange Nachtfahrt

PR #<Nummer> · 29.11.2026 · Auftrag: Noah «A» / «damit fortfahren» (Karte und Anstiege) und «1a 2a 3a 4a 5b» (Prüfung der geplanten Tour «Neuland-Runde»); Thread «Packen nach Taschen am Bike ausbauen»

## Was ist neu
**Strecke**
- Die Karte der Strecke einer geplanten Tour nennt Start und Ziel mit ihrem Ort (vorher nur zwei Punkte ohne Namen); bei einer Rundtour steht ein Punkt «Start und Ziel».
- Jeder Anstieg steht als nummerierter Punkt auf der Karte (Mitte des Anstiegs, gleiche Nummer wie in der Liste darunter). Ein Tipp auf den Punkt öffnet diesen Anstieg im Profil darunter und springt zu seiner Karte.
- Die Karte jedes Anstiegs zeigt zusätzlich «Höhe unten» und «Fahrzeit hoch (geschätzt)».
- Hat man unter der Karte «Brunnen und Werkstätten suchen» gedrückt, nennt jeder Anstieg die Brunnen und Velo-Läden am Fuss und oben (bis 3 km von dort); sonst steht ein Hinweis, wie man sie holt.
- **Nur echte Anstiege (Noah «1a», ab 4 %):** als Anstieg zählt, was im Schnitt mindestens 4 % steigt; ein flaches Stück am Fuss zählt nicht mit (der Fuss liegt dort, wo das erste Zehntel der Höhenmeter erreicht ist). Die Zahl «Anstiege», die Liste und die Punkte auf der Karte zählen gleich. Auf der Rennseite ändert sich nichts.

**Taschen, Licht, Verpflegung**
- **Flaschenhalter:** liegen mehr als 6 Sachen in einem Flaschenhalter, steht unter dem Velo-Bild «… : 51 Sachen (4.7 kg). Ein Flaschenhalter trägt eine Flasche, keine Ausrüstung: gibt es eine Tasche für diese Sachen?» mit «Taschen ändern ›».
- **Licht:** der Hinweis «Du fährst nach Sonnenuntergang» rechnet die Dunkelstunden der Tour (die Etappe mit den meisten) gegen deine Lichter von der Live-Seite: pro Licht die Stunden bei voller Ladung im gewählten Modus und «reicht», «reicht knapp» oder «reicht nicht», dazu eine Stufe, die reicht, oder «Laden unterwegs einplanen» (mit Ladezeit). Ohne Lichter steht ein Link zur Live-Seite. «Leuchtstreifen Arm» stand doppelt (als Lampe und als Weste): jetzt zählt er nur als Weste.
- **Verpflegung:** unter der Packliste steht eine Zeile mit den Kohlenhydraten und dem Wasser deines Verpflegungsplans für die Fahrstunden der Tour (Kohlenhydrate pro Stunde, Wasser pro Stunde, deine Produkte), dazu was deine Flaschen fassen und wie viel du unterwegs auffüllst; Link zum Verpflegungsplan.
- **Energie-Zeile im Wetter (Fehler behoben):** «Pro Fahrtag etwa … kcal, iss … g Kohlenhydrate» rechnete höchstens 10 Fahrstunden; eine Fahrt von 20 Stunden zählte nur halb. Jetzt zählt sie die echten Fahrstunden.

## Was fällt weg oder rutscht tiefer
- Weg: lange flache Stücke, die bisher als «Anstieg» zählten (zum Beispiel 25 km mit 0,4 %). Dein Eintrag «Deine Notiz zu diesem Anstieg» bleibt an seinem Platz (der Schlüssel ist weiter der Fuss der ganzen Strecke).
- Tiefer: nichts. Das Profil und die vier Zahlen bleiben.
- Die zweite «Leuchtstreifen»-Zeile im Licht-Hinweis fällt weg (war ein Fehler).

## Selbst entschieden
- Der Punkt sitzt in der Mitte des Anstiegs, nicht am Fuss: viele Anstiege beginnen am Start, dort steht schon der Start-Punkt.
- Keine Ankunftszeit und keine Dunkelheits-Warnung pro Anstieg: eine geplante Tour hat noch keine Startuhrzeit. Sie kommt, wenn die Tour eine hat (nicht erfunden).
- Kein «Einkehr»: die Suche entlang der Strecke kennt nur Brunnen, Velo-Läden und Pumpen (OpenStreetMap); Restaurants kennt sie nicht.
- Die Fahrzeit hoch ist eine Schätzung aus den Metern pro Stunde, die die Rennseite schon benutzt (`climbRateOf`).
- Die Karte von Rennen und Rückblick ändert sich nicht (die Punkte erscheinen nur, wo die Seite Anstiege meldet).
- Ein Anstieg mit langem flachem Anlauf und kurzer steiler Rampe kann unter 4 % im Schnitt fallen und dann nicht mehr zählen (Noahs Regel, bewusst so).
- Bei einer Rundtour steht ein Punkt «Start und Ziel» statt zwei übereinander.
- «Mehr als 6 Sachen» im Flaschenhalter ist die Schwelle (`CAGE_MAX_ITEMS`, `src/lib/bikes.js`), ein Flaschenhalter trägt eine Flasche und etwas Kleines.
- Die Lichter liegen nur in diesem Browser (Live › Lichter); deshalb zählt der Hinweis nur dort, wo sie eingetragen sind, sonst führt er zur Live-Seite. Rechnung mit voller Ladung am Start.
- Verpflegung: nur die Mengen als Zeile, die Packliste selbst bekommt keine neuen Teile (Teile haben keine Gramm Kohlenhydrate, die Produkte des Verpflegungsplans sind keine Packlisten-Teile). Wer die Zeile ansieht, passt die Teile selbst an.
- Die gelbe Nachtbrille steht weiter unter «Regen» (nicht angefasst).
- Zwei Zeiten («17 h» oben, «Fahrzeit 20 h 10» bei der Strecke) und zwei Temperaturen (Kopf –3 bis 4 °C, Wetterblock kältester Punkt 1 °C) sind noch nicht geklärt.
- Daten: nichts neu gespeichert (die Orte kommen aus der schon gespeicherten Suche, `pois.<Tour>` in `db.meta`; die Lichter liegen wie bisher im Browser).
- Wächter: `tests/e2e/strecke-anstiege.spec.js`, `tests/e2e/nachtfahrt.spec.js`; Einheiten in `tests/routeclimbs.test.js` und `tests/nachtfahrt.test.js`.

## Entscheide (eigene Datei `docs/decisions/tour-pruefung.md`)
- 29.11.2026: Anstiege auf der Karte, ab 4 % im Schnitt; Taschen-Hinweis, Licht mit Akkudauer, Verpflegungszeile (Noah «A», «1a 2a 3a 4a 5b»)

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine geplante Tour mit GPX öffnen (Handy): Start und Ziel tragen ihre Namen, jeder Anstieg ist ein Punkt mit Nummer; ein Tipp öffnet ihn mit «Höhe unten» und «Fahrzeit hoch».
2. «Brunnen und Werkstätten suchen» drücken: die Karte des Anstiegs nennt Brunnen und Läden am Fuss und oben.
3. Eine Tour mit langer Fahrt in die Nacht: Hinweis «Du fährst nach Sonnenuntergang» mit Dunkelstunden und Lichtern, Verpflegungszeile unter der Packliste, Hinweis zum vollen Flaschenhalter.
