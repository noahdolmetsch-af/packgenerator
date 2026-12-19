# Hören ausbauen: Radio live, Videos, Hörbücher und Übungen

PR (Nummer folgt beim Öffnen) · 19.12.2026 · Auftrag: Noah «1a 2b 3a und weiter ausbauen, neue lieblingsfunktion!! wichtig 4a 5a» (Thread «Hören mit mehr kostenlosen Inhalten ausbauen»)

## Was ist neu
- **Reiter in Hören:** «Podcasts» (alles wie bisher), «Radio», «Videos», «Hörbücher» und «Übungen». Die Player-Karte steht auf jedem Reiter.
- **Radio live:** «Sender für dich» mit SRF 1, 2 Kultur, 3, 4 News, Virus, Radio Swiss Pop, Classic, Jazz, Deutschlandfunk, Kultur und Nova. «Live hören» spielt den Sender im Player von Hören, auch im Hintergrund und mit Schlaf-Timer; die kleine Leiste auf anderen Seiten zeigt «Live».
- **Sender suchen** im offenen Verzeichnis radio-browser.info (nur Sender mit sicherem https-Stream).
- **Meine Sender:** der Stern behält einen Sender; im ⋯ umbenennen oder herausnehmen (mit Rückgängig).
- **Hörbücher:** kostenlose Hörbücher von LibriVox (aus dem Internet Archive). Regale «Beliebt auf Deutsch», «Abenteuer und Reisen», «Auf Englisch: Abenteuer», Suche nach Titel oder Autor. «Anhören» spielt Kapitel für Kapitel im Player (am Ende folgt das nächste), «Kapitel» zeigt alle einzeln. «Weiterhören» macht dort weiter, wo du aufgehört hast; der Stern behält ein Buch unter «Meine Hörbücher».
- **Videos:** einen YouTube-Link einfügen (Video, Short, Playlist, Kanal): er steht unter «Meine Videos» und spielt oben auf der Seite. Ein Wort sucht Video-Podcasts; für die ersten fünf Themen stehen Video-Podcasts da; «Auf YouTube suchen» öffnet YouTube pro Thema.
- **Übungen:** Atmen (mit Atemkreis), Meditation und Dehnen nach Velo oder Skitour, gesprochen von der Stimme des Geräts. Pause, Stimme an/aus, Beenden; eine fertige Atem- oder Meditationsübung lässt sich als geführte Meditation eintragen.

## Was fällt weg oder rutscht tiefer
- nichts. Über den Folgen steht neu die Reiterzeile «Podcasts · Radio · Videos · Hörbücher · Übungen».

## Selbst entschieden
- Ein Sender der Startliste, dessen Stream nicht spielt, wird einmal im Verzeichnis nach Namen gesucht und mit dessen Stream erneut gestartet.
- Stream-Adressen und Verzeichnis liessen sich aus der Arbeitsumgebung nicht erreichen; geprüft ist alles mit nachgebildeten Antworten. Die Startliste nutzt die bekannten Adressen von SRG und Deutschlandradio.
- Die Podcast-Folgen werden nur auf dem Reiter «Podcasts» geladen.
- Keine vorgegebenen YouTube-Kanäle (Kennungen nicht prüfbar); eigene Links, Video-Podcasts und Links zur YouTube-Suche.
- «Als Meditation eintragen» nur auf Tipp und ohne Rückgängig (das Häkchen im Wochenplan bliebe sonst stehen); löschen im Meditations-Verlauf.
- LibriVox selbst lässt keine Abfrage aus dem Browser zu; die Bücher kommen aus dem Internet Archive, wo LibriVox sie ablegt. Ein Kapitel zählt nicht als «Gehört»; das Kapitel, bei dem du bist, bleibt auf dem Gerät.
- Selbsterklärend, nichts überladen, nichts schlechter: eine Reiterzeile mehr; Radio hat oben die Suche, dann Meine Sender, dann die Startliste, unten ein Satz, woher der Ton kommt. Hörbücher gleich aufgebaut: Suche, Weiterhören, Meine Hörbücher, Regale (am Handy ab dem zweiten zugeklappt). Videos: oben das Video, dann ein Feld, Meine Videos, Video-Podcasts, Links zur YouTube-Suche. Übungen: drei Gruppen mit «Start», die laufende Übung oben.

## Entscheide (eigene Datei `docs/decisions/hoeren-ausbau.md`)
- 19.12.2026: «1a 2b 3a … 4a 5a»; drin: 1a (Radio), 2b ohne Schlüssel (Videos), 3a (Hörbücher), 4a (Übungen), 5a (Reiter). Offen: Vorschläge von YouTube per Schlüssel (braucht Noahs Schlüssel und einen Daten-PR für `api/`).

## Stand im Plan (roadmap.md / vorhaben.md)
- Hören: Radio, Videos, Hörbücher, Übungen erledigt; als Nächstes YouTube-Vorschläge per Schlüssel (nach Noahs Ja) und Hörbücher/Folgen offline speichern.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Hören › Reiter «Radio», bei Radio SRF 3 «Live hören»: der Player zeigt «Live», der Ton läuft.
2. Eine andere Seite öffnen: die kleine Leiste zeigt den Sender mit «Live»; Pause hält an, Weiter spielt wieder, was jetzt läuft.
3. «Jazz» suchen, bei einem Sender den Stern tippen: er steht unter «Meine Sender».
4. Reiter «Hörbücher», bei einem Buch «Anhören»: der Player zeigt «Kapitel 1 von …»; nach einem Neuladen steht das Buch unter «Weiterhören».
5. Reiter «Videos», einen YouTube-Link einfügen und «Hinzufügen»: das Video spielt oben auf der Seite.
6. Reiter «Übungen», bei «Box-Atmung» «Start»: die Stimme spricht, der Kreis atmet; am Ende «Als Meditation eintragen».
