# Beim Planen die Einkehr wählen

PR · 07.12.2026 · Auftrag: Noah «1a» (Thread «Mehr schwere MTB-Touren», nach seiner Frage, ob der Schritt «Planen» zu Ende gedacht ist)

## Was ist neu
- Das Fenster «Tour planen» fragt «Wo willst du einkehren?»: eine Liste der Orte zum Essen auf dem Weg, mit «offen» oder «zu, wenn du kommst» für den Tag im Fenster. Vorgewählt sind höchstens drei, die die längsten Strecken ohne Halt schliessen; bei der kurzen Variante ist der Wendepunkt immer dabei.
- Nur was angekreuzt ist, ist «geplant» (Live-Karte «Rast suchen» zeigt es zuerst, die Zeile «Essen für unterwegs» und die Notiz der Tour nennen es). Die übrigen gefundenen Orte bleiben der App bekannt.
- Ein Start für beides: Tag und Zeit von «Eine Einkehr unterwegs» gelten im Fenster, wenn du sie geändert hast.
- Auf der Packliste hat die Zeile «Essen für unterwegs» den Knopf «Ändern»: Orte an- oder abkreuzen, sofort gespeichert; die Zeile bleibt auch ohne geplanten Ort.

## Was fällt weg oder rutscht tiefer
- Die Tour bekommt nicht mehr jeden gefundenen Ort als «geplant»; wer alle will, kreuzt sie an.

## Selbst entschieden
- Die Notiz der Tour nennt nur angekreuzte Orte.
- Kein neues Fenster für «Ändern»: eine Liste unter der Zeile (kein Rand-Problem, kein neuer Wächter-Fall).
- Mehrtages-Touren (Tag je Etappe) und der Weg ohne Velo sind nicht Teil dieses Pakets.

## Entscheide (eigene Datei `docs/decisions/einkehr-auswahl.md`)
- 07.12.2026: Noahs «1a».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tourenvorschläge › eine Tour › «Eine Einkehr unterwegs» › «Als Tour planen» bei der kurzen Variante: die Liste «Wo willst du einkehren?» erscheint, der Wendepunkt ist angekreuzt.
2. Einen weiteren Ort ankreuzen, «Neue Tour»: die Packliste nennt beide bei «Essen für unterwegs».
3. In dieser Zeile «Ändern», einen Ort abkreuzen: die Zeile folgt sofort.
