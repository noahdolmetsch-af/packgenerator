# Versorgung an der Strecke: Läden, Tankstellen und Essen auf der Tour-Seite

PR #<Nummer> · 29.12.2026 · Auftrag: Noah «1d 2d» (Thread «Verpflegung entlang der Rennstrecke zeigen»)

## Was ist neu
- Die Karte «Brunnen und Velo-Werkstätten an der Strecke» (Tour › Planen › Strecke) heisst jetzt **«Versorgung an der Strecke»**. Eine Suche (ein Tipp, dieselben 15-km-Stücke wie bisher) findet Wasser, **Läden** (Supermarkt, Bäckerei, Kiosk, Dorfladen, Hofladen), **Tankstellen** (mit Shop, wenn OpenStreetMap das weiss), **Essen** (Restaurant, Café, Imbiss) und die Velo-Werkstätten und Pumpen. Eine Liste nach km, fünf Chips (Wasser, Läden, Tankstellen, Essen, Velo) mit ihren Zahlen, dieselben Zeichen in Profil und Karte.
- Hat die Tour einen Starttag, steht bei jedem Ort mit Öffnungszeiten, ob er **offen ist, wenn du ankommst** («Offen, wenn du ankommst (Di., 09:10), bis 18:00» oder «Zu, wenn du ankommst (Di., 12:40); öffnet um 13:30»). Die Ankunft rechnet die App wie der Verpflegungsplan (Starttag, Startstunde, dein Tempo, Höhenmeter).
- Die Orte kommen auch in die **gemeinsame Stelle der Strecke** (`race-poi:<Tour>`), die Rennen, Live-Karte, Stopps in der Nähe, «Rast suchen» und der Verpflegungsplan lesen. Umgekehrt zeigt die Karte, was das Rennen dort fand (bis 250 m neben der Strecke). Ein Ort, der einmal gefunden ist, steht überall.
- Damit die Liste lesbar bleibt, bleiben pro 5 km höchstens 3 Läden, 2 Tankstellen und 3 Essen-Orte (die mit Öffnungszeiten und die näheren zuerst); Brunnen und Velo-Werkstätten werden nie gekürzt.
- Eine Liste von früher (nur Brunnen) fragt beim Öffnen der Tour einmal von selbst nach (nur mit Internet, höchstens alle zehn Minuten); danach sind Läden, Tankstellen und Essen da. Die Anstiege nennen am Fuss und oben jetzt auch Läden und Tankstellen.

## Was fällt weg oder rutscht tiefer
- Die drei Chips «Wasser», «Werkstatt», «Pumpe» sind jetzt fünf Chips; Werkstatt und Pumpe stehen zusammen unter «Velo». Der Knopf «Brunnen und Werkstätten suchen» heisst «Versorgung entlang der Strecke suchen». Auf der Tourenvorschlags-Seite bleibt die Karte «Velo-Werkstätten und Pumpen» wie sie war (dort sucht die Einkehr das Essen).

## Selbst entschieden
- Seite erklärt sich selbst: ja, die Karte bleibt eine Karte mit einem Knopf und Chips (Content first: nichts neu über dem Inhalt). Nichts überladen: die Zeile mit Öffnung/Zu steht nur, wenn der Ort Öffnungszeiten hat und die Tour einen Starttag; Läden, Tankstellen und Essen sind pro 5 km begrenzt. Nichts schlechter: Brunnen, Werkstätten, Profil-Band, Untergrund-Streifen und Lücken-Zeile wie vorher.
- Fertig-Regel: Seite, Absprung und «Gut zu wissen» bestehen schon (`f.routepois` mit neuem Namen, Text und Schritten); leerer Zustand und nächster Schritt wie bisher (Knopf, Hinweiszeile).
- Der Verpflegungsplan (`Fuel.svelte`) liest die Läden und Tankstellen jetzt aus der gemeinsamen Stelle, ohne dass sein Code sich ändert.

## Entscheide (eigene Datei `docs/decisions/versorgung-tour-karte.md`)
- 29.12.2026: eine Suche, eine Liste, eine gemeinsame Stelle für Tour-Karte, Rennen, Stopps und Einkehr (Noah «1d 2d»).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung. Folgeschritte aus Noahs Wahl: Wasser-Lücke mit Wassermenge (4d), Nacht und Sonntag (5d, 6d), Stern «Muss» und Edge (7d).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tour mit GPX-Strecke und Starttag öffnen, Planen › Strecke › «Versorgung entlang der Strecke suchen».
2. Die Liste zeigt Läden, Tankstellen und Essen; die Chips ändern die Liste; Orte mit Öffnungszeiten sagen «Offen» oder «Zu, wenn du ankommst».
3. Dasselbe Rennen › Entlang der Strecke zeigt dieselben Orte.
