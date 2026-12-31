# Sonntag und Feiertag auf der Tour: Hinweis und Reserve

PR (Nummer folgt) · 31.12.2026 · Auftrag: Noah «6d» (Thread «Verpflegung entlang der Rennstrecke zeigen»; «fortfahren mit teil 4-6» am 31.12.2026)

## Was ist neu
- Liegt ein **Sonntag oder landesweiter Feiertag** in den Tagen der Tour, steht in der Karte **«Versorgung an der Strecke»** eine Zeile: «Sonntag 11. Okt.: Läden sind oft zu (Meist zu; offen an Bahnhöfen und Tankstellen). Kaufe vorher ein und nimm mehr zu essen und zu trinken mit.» Der Satz in Klammern kommt aus der **Länder-Info des Rennen-Bereichs** (Land des Startpunkts).
- Im **Verpflegungsplan** (Touren › Verpflegung) steht an solchen Tagen eine Zeile mit der **Reserve**: «Sonntag: Läden können zu sein. Nimm etwa 25 % mehr mit: 70 g und 1 l.» Die Tabelle des Plans selbst bleibt, wie sie ist.
- Feiertage kennt die App für **CH, LI, DE, AT, FR und IT** (landesweit, mit Ostern, Auffahrt, Pfingstmontag); in anderen Ländern gilt nur der Sonntag.

## Was fällt weg oder rutscht tiefer
- nichts. An einem Werktag erscheint keine Zeile.

## Selbst entschieden
- Seite erklärt sich selbst: ja, je eine Zeile in bestehenden Karten, nichts über dem Inhalt (Content first); nichts überladen: sie steht nur, wenn ein Sonntag oder Feiertag in der Tour liegt.
- Reserve = ein Viertel (25 %) der Kohlenhydrate und des Wassers des Plans, Kohlenhydrate in 5-g-Schritten. Die Zahl ist meine Annahme; Noah hat «mehr Reserve» gewählt, nicht wie viel.
- Feiertage nur landesweit und nur für sechs Länder (regionale wie Fronleichnam in einzelnen Kantonen fehlen); das Land kommt aus dem Startpunkt der Strecke.
- Die Zeilen der Läden stehen weiter einzeln mit «zu, wenn du ankommst» (aus den Öffnungszeiten); der neue Hinweis ersetzt das nicht, er gilt auch für Orte ohne Öffnungszeiten.
- Fertig-Regel: Seite, Absprung und «Gut zu wissen» bestehen schon (`f.routepois`, `f.fuel`); leerer Zustand und nächster Schritt wie bisher.

## Entscheide (eigene Datei `docs/decisions/versorgung-ruhetag.md`)
- 31.12.2026: Sonntag/Feiertag als Hinweis und Reserve (Noah «6d»).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung. Folgeschritt aus Noahs Wahl: Stern «Muss» (7d).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tour mit GPX-Strecke, die an einem Sonntag startet: Planen › Strecke › Versorgung suchen: die Zeile nennt den Sonntag.
2. Touren › Verpflegung für dieselbe Tour: die Zeile mit der Reserve steht unter den Summen.
3. Tour an einem Werktag: keine der beiden Zeilen.
