# Podcasts spielen in der App

PR (Nummer folgt beim Öffnen) · 19.12.2026 · Auftrag: Noah «Podcasts direkt in der app abspielen. Podcast Vorschläge als Favoriten markieren können», «Der podcast player soll dabei super cool sein, viele funktionen haben und podcasts im hintergrund abspielen können» (Thread «Podcasts in der App abspielen und merken»)

## Was ist neu
- **«Abspielen» bei jeder Folge** in Ich › Hören: oben steht die Player-Karte mit Titel, Leiste zum Springen, 15 Sekunden zurück, Abspielen oder Pause, 30 Sekunden vor, Tempo (ein Tipp wechselt: 1×, 1,2×, 1,5×, 1,75×, 2×, 0,8×), Schlaf-Timer (5, 15, 30, 45, 60 Minuten oder Ende der Folge), «Als Nächstes» (die nächste gemerkte Folge) und der Weg in die Podcast-App.
- **Im Hintergrund**: die Folge läuft beim Seitenwechsel und bei gesperrtem Bildschirm weiter; auf anderen Seiten zeigt eine kleine Leiste (am Handy unten links, am Computer oben rechts) Sendung, Titel, Zeit und Pause/Weiter. Die Medien-Steuerung des Handys zeigt Titel und Sendung mit Pause, 15/30 Sekunden und Leiste.
- **Weiter, wo du aufgehört hast**: die Stelle jeder Folge wird gemerkt (3 Sekunden davor, nur auf diesem Gerät). Am Ende zählt die Folge als gehört, die nächste gemerkte startet.
- **Favoriten-Sendungen**: der Stern neben «Abspielen» macht die Sendung zum Favoriten (mit Rückgängig). Der Block «Favoriten-Sendungen» auf Hören zeigt ihre neuesten Folgen.
- «Heute hören» auf Heute und der Hör-Tipp bei «Bereit für heute?» haben ein «Abspielen» neben dem alten Weg in die Podcast-App.

## Was fällt weg oder rutscht tiefer
- Der Knopf «Anhören» wird zu «Abspielen». Das Öffnen in der Podcast-App steht jetzt im ⋯ jeder Folge («Podcast-App»); hat eine Folge keine Klangadresse, bleibt «Anhören».

## Selbst entschieden
- **Favorit meint die Sendung**, nicht die Folge: Folgen merkt man schon über «Für später merken», eine Sendung zu behalten ist neu und trägt weiter (neue Folgen kommen von selbst). Wünscht Noah den Stern an der einzelnen Folge, ist das eine kleine Änderung.
- Favoriten stehen in der Einstellung `hoeren` (Feld `favs`, im Backup, kein neues Datenformat), nicht in den App-Favoriten (Seiten und Kacheln mit Stern).
- Kein eigener Vermittler in `api/`: der Ton kommt direkt von der Sendung; Offline-Speichern bleibt offen (braucht den Vermittler und Speicherplatz, eigene Frage).
- Zu Ende gehört setzt «Gehört» selbst (ohne Rückgängig-Meldung, denn man kann die Marke im ⋯ nehmen).
- Selbsterklärend, nichts überladen, nichts schlechter: die Player-Karte steht nur, solange eine Folge läuft; sonst ist die Seite wie vorher (eine Zeile mehr: der Stern pro Folge). Die kleine Leiste erscheint nur beim Abspielen und folgt dem Muster der Timer-Leiste.
- Die Klangdatei wird nur auf einen Tipp geladen (Vorladen nur der Länge), die Adresse wird bei http auf https gestellt.

## Entscheide (eigene Datei `docs/decisions/hoeren-player.md`)
- 19.12.2026: Abspielen in der App, im Hintergrund, Favorit = Sendung.

## Stand im Plan (roadmap.md / vorhaben.md)
- Podcast-Bibliothek: «Abspielen in der App» ist erledigt; offen bleibt Offline-Speichern.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Hören öffnen, bei einer Folge «Abspielen» tippen: oben erscheint der Player, die Zeit läuft.
2. «30 Sekunden vor», dann den Tempo-Knopf tippen; eine andere Seite öffnen: die kleine Leiste zeigt die Folge, «Pause» hält an.
3. Am Handy den Bildschirm sperren: der Ton läuft weiter, der Sperrbildschirm zeigt Titel und Pause.
4. Zurück in Hören den Stern bei einer Folge tippen: der Block «Favoriten-Sendungen» erscheint mit der neuesten Folge dieser Sendung; nochmals tippen nimmt sie heraus.
