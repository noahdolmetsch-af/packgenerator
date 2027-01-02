# Was hattest du an?

Auftrag: Noah «1-5 a» (01.01.2027), Thread «Kleider nach der Fahrt erfassen». Entscheid: `docs/decisions/kleider-nach-fahrt.md`.

## Was ist neu
- Am Ende der Fahrt-Seite einer Radfahrt (Training) steht die Zeile «Was hattest du an? ›». Sie führt auf die Tour-Seite, Teil «Gepäck», zur neuen Karte «Was hattest du an?».
- Die Karte zeigt die Kleider von Kopf bis Füsse aus dem Kleiderschrank. Beginnt die Tour ohne Kleider, schlägt sie die Kleider der letzten Fahrt bei ähnlichem Wetter vor («Passt so»). Ein Tipp auf ein Teil tauscht es gegen ein anderes derselben Stelle (das Fenster «Tauschen» der Packliste), «Teil dazu» wählt aus dem Kleiderschrank, das Menü ⋯ nimmt ein Teil von der Liste (Rückgängig).
- «In der Tasche»: Teile, die nicht getragen wurden, lassen sich als «Nicht gebraucht» markieren; sie kommen beim nächsten Packen wieder.
- «Was hast du vermisst?» (unter Gepäck) schlägt Teile des Kleiderschranks vor, die nicht dabei waren (Sonnenbrille, dünne Handschuhe): ein Tipp genügt. Was du nicht besitzt, tippst du ein und setzt es mit einem Tipp auf die Wunschliste.
- Im Kleiderschrank steht bei jedem Teil «5× dabei · zuletzt am …».
- Eine Fahrt, die noch keine Tour war, wird beim Speichern der Kleider zur Tour mit Packliste (wie bei «Gepäck eintragen», mit Rückgängig).

## Was fällt weg oder rutscht tiefer
- Kleidung steht nicht mehr in der Liste des Gepäcks auf der Tour-Seite, sondern nur in der Karte «Was hattest du an?» (jede Sache nur einmal).

## Selbst entschieden
- Selbstprüfung (Regel 1): nichts über dem Inhalt (eine geschlossene Zeile am Seitenende der Fahrt-Seite, eine Karte im Teil «Gepäck»); nichts schlechter.
- Die Zahl im Kleiderschrank heisst «5× dabei» wie in Material (eine Zahl an einer Stelle, `alongOf`), nicht «getragen».
- Die Zeile steht nur auf Radfahrten (Noah schrieb von Radfahrten).
- Eine Fahrt mit der Tour im Plan, zu der sie gehört, hat keine eigene Karte (das Gepäck liegt bei der Tour), wie bisher.
- Ändert sich die Liste einer Tour mit gespeichertem Rückblick, wird «Packliste, wie gepackt» mit angepasst, damit «Was war dabei» stimmt.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- `docs/decisions/kleider-nach-fahrt.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge)
1. Training › eine Radfahrt öffnen, am Ende «Was hattest du an?» tippen: die Tour-Seite öffnet bei der Karte.
2. Ein Teil tippen und tauschen; «Rückgängig» in der Meldung.
3. Unter «Was hast du vermisst?» ein Teil antippen, im Kleiderschrank steht es dann auf keiner Liste mehr als Vorschlag.
4. Kleiderschrank: «n× dabei · zuletzt am …» bei Teilen, die auf Touren waren.
