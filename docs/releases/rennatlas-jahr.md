# Rennatlas: das ganze Jahr und eine kürzere Liste

Auftrag: Noah 29.11.2026 «die seite wird nach dem import viel zu lange … jahresübersicht mit allen rennen» und «1a 2a 3a 4a» (Thread «Bikepacking-Rennen: Stand und Ideen zeigen»). Stützt Klarheit (Überblick auf einen Blick) und Auffindbarkeit.

## Was ist neu
- Rennatlas hat einen vierten Reiter «Jahr»: Januar bis Dezember mit allen Rennen der Datei als dünne Balken (deine kräftig, Überschneidungen rot). Tippen auf einen Balken öffnet das Rennen, Tippen auf einen Monat zeigt ihn in der Liste. Am Handy stehen zwölf Monatszeilen mit der Zahl der Rennen und den Namen deiner Rennen. Der Reiter folgt den Filtern der Liste und sagt das.
- Rennen ohne Tag stehen in einer eigenen Zeile am Ende («n Rennen ohne Tag»); Tippen zeigt sie in der Liste.
- Die Liste ohne Filter zeigt zuerst deine Rennen (Favoriten, angemeldet, in der App) und die nächsten 20. «Noch n Rennen nach Monaten zeigen» klappt den Rest als eingeklappte Monate auf; «Weniger Rennen zeigen» schliesst ihn. Jede Suche oder jeder Filter zeigt wie bisher alle passenden Rennen. Eine kurze Liste bleibt ganz.
- Neue Pille «Monat» in der Liste, wenn du von «Jahr» kommst.
- Karte und Liste zählen Favoriten gleich: «8 Rennen: 4 angemeldet, 6 Favoriten (2 davon auch angemeldet)».
- Der Zeitstrahl «Mein Rennjahr» bleibt unverändert (nur deine Rennen, Erholungstage, freie Fenster).

## Was fällt weg oder rutscht tiefer
- Rennen weiter hinten in der Liste (nach den ersten 20 nach deinen) stehen hinter «Noch … Rennen nach Monaten zeigen», eingeklappt nach Monaten.

## Selbst entschieden
- «Nächste 20» heisst die 20 nächsten Rennen ab heute, die nicht schon deine sind; vergangene Rennen stehen im Rest.
- Das Jahr im Reiter «Jahr» ist wie im Zeitstrahl das Jahr mit den meisten Rennen; bei mehreren Jahren wählt man oben.
- Kein neuer Absprung und keine neue Funktion in `features.js`: Teil des bestehenden Rennatlas.
- Die Daten (Datei, Einstellungen, Backup) ändern sich nicht; der gewählte Monat gilt nur in der geöffneten Ansicht.

## Entscheide (eigene Datei `docs/decisions/rennatlas-jahr.md`)
- 29.11.2026: Reiter «Jahr», kurze Liste, Monatsansicht am Handy, Zeile «Ohne Datum»

## Stand im Plan (roadmap.md / vorhaben.md)
- Rennatlas: Jahresübersicht mit allen Rennen fertig; offen: Versorgung, Anreise, Ziele für die übrigen Rennen suchen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rennen › Rennatlas: die Liste ist kurz, am Ende «Noch … Rennen nach Monaten zeigen».
2. Einen Monat aufklappen, «Weniger Rennen zeigen» schliesst ihn.
3. «Jahr» tippen: alle Rennen stehen auf dem Jahr; einen Monat tippen, die Liste zeigt nur ihn.
4. «Karte» tippen: Die Zahlen der Favoriten stimmen mit der Liste.
