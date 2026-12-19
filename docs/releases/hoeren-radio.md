# Radio live in Hören

PR (Nummer folgt beim Öffnen) · 19.12.2026 · Auftrag: Noah «1a 2b 3a und weiter ausbauen, neue lieblingsfunktion!! wichtig 4a 5a» (Thread «Hören mit mehr kostenlosen Inhalten ausbauen»)

## Was ist neu
- **Reiter in Hören:** «Podcasts» (alles wie bisher) und «Radio». Die Player-Karte steht auf beiden Reitern.
- **Radio live:** «Sender für dich» mit SRF 1, 2 Kultur, 3, 4 News, Virus, Radio Swiss Pop, Classic, Jazz, Deutschlandfunk, Kultur und Nova. «Live hören» spielt den Sender im Player von Hören, auch im Hintergrund und mit Schlaf-Timer; die kleine Leiste auf anderen Seiten zeigt «Live».
- **Sender suchen** im offenen Verzeichnis radio-browser.info (nur Sender mit sicherem https-Stream).
- **Meine Sender:** der Stern behält einen Sender; im ⋯ umbenennen oder herausnehmen (mit Rückgängig).

## Was fällt weg oder rutscht tiefer
- nichts. Über den Folgen steht neu die Reiterzeile «Podcasts · Radio».

## Selbst entschieden
- Ein Sender der Startliste, dessen Stream nicht spielt, wird einmal im Verzeichnis nach Namen gesucht und mit dessen Stream erneut gestartet.
- Stream-Adressen und Verzeichnis liessen sich aus der Arbeitsumgebung nicht erreichen; geprüft ist alles mit nachgebildeten Antworten. Die Startliste nutzt die bekannten Adressen von SRG und Deutschlandradio.
- Die Podcast-Folgen werden nur auf dem Reiter «Podcasts» geladen.
- Selbsterklärend, nichts überladen, nichts schlechter: eine Reiterzeile mehr; Radio hat oben die Suche, dann Meine Sender, dann die Startliste, unten ein Satz, woher der Ton kommt.

## Entscheide (eigene Datei `docs/decisions/hoeren-radio.md`)
- 19.12.2026: «1a 2b 3a … 4a 5a»; dieses Paket: 1a und die Reiter aus 5a.

## Stand im Plan (roadmap.md / vorhaben.md)
- Hören: Radio erledigt; als Nächstes Hörbücher (LibriVox), Videos, geführte Übungen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Hören › Reiter «Radio», bei Radio SRF 3 «Live hören»: der Player zeigt «Live», der Ton läuft.
2. Eine andere Seite öffnen: die kleine Leiste zeigt den Sender mit «Live»; Pause hält an, Weiter spielt wieder, was jetzt läuft.
3. «Jazz» suchen, bei einem Sender den Stern tippen: er steht unter «Meine Sender».
