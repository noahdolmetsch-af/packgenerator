# Eigene Audios auf der Meditationsseite

PR · 05.12.2026 · Auftrag: Noah «4a» und «1a 2a 3a» (Thread «Meditation mit YouTube-Playlist ausbauen»)

## Was ist neu
- Unter der Karte «Playlist» steht die Karte **«Eigene Audios»**: Du wählst eine Audiodatei vom Handy (MP3, M4A, OGG, WAV), sie bekommt einen Namen (aus dem Dateinamen, umbenennen geht) und liegt danach auf dem Gerät. Sie spielt ohne Internet.
- **«Mit Audio starten · N Min.»**: der Timer läuft mit (Art «Geführt», zählt als Meditation für Protokoll, Meilensteine und Challenge), kein Start-Gong, leiser Gong am Schluss. Ist die Datei kürzer als die Zeit, ist es still bis zum Gong; ist sie länger, blendet sie am Ende aus. **«Nur abspielen»** spielt ohne Timer (mit Pause und Stopp).
- Pause in der laufenden Sitzung pausiert das Audio mit; der Sperrbildschirm zeigt den Namen mit Pause und Weiter. Das Audio läuft auch weiter, wenn du die Seite verlässt.
- Grenzen: höchstens 100 MB pro Datei; ab 300 MB zusammen sagt die Karte, dass das viel ist. Entfernen mit Rückgängig.
- Die **Dateien sind nicht im Backup und nicht im Abgleich** (Noah «1a»); nur die Namensliste ist dabei. Auf einem neuen Handy bietet die Karte «Datei neu wählen» an.

## Was fällt weg oder rutscht tiefer
- nichts. Die Karte steht unter der Playlist-Karte; die Meditationsseite wird dadurch etwas länger.

## Selbst entschieden
- Eigener kleiner Speicher für die Dateien (`pack-generator-audio`) statt einer neuen Tabelle in der App-Datenbank: kein Schema-Wechsel, nichts im Backup, kein Gewicht für den Gratis-Abgleich.
- Ein Audio-Element für die ganze App (läuft beim Verlassen der Seite weiter); die Datei wird schon beim Wählen geladen, damit der Tipp auf «Starten» den Ton sofort starten darf (Regel des Browsers).
- Kein Start-Gong bei einer Sitzung mit Audio; kein Wiederholen der Datei (Noah «3a»).
- Gelöschte Datei: bleibt für die Zeit des Rückgängig und wird dann gelöscht (kein Aufräum-Lauf, der aus Versehen etwas löschen könnte).
- Sprungstelle (Fertig-Regel 2): die Karte selbst auf der Meditationsseite; «Gut zu wissen» und Handbuch-Schritte in `f.medaudio`.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 05.12.2026: Eigene Meditations-Audios (siehe `docs/decisions/meditation-audio.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- Meditation stärker nach vorn (Leitfaden): die auf der Warteliste stehenden eigenen Audiodateien sind gebaut.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Meditation: unter der Playlist «+ Audio» tippen, eine MP3 vom Handy wählen: Sie erscheint als Chip mit dem Dateinamen und «Belegt … MB».
2. «Mit Audio starten · 20 Min.»: Die Sitzung läuft, das Audio spielt. Pause tippen: beides hält an; Weiter: beides geht weiter.
3. Samsung: Bildschirm sperren: Das Audio sollte weiterlaufen, der Sperrbildschirm zeigt Pause. Ist die Datei kürzer als die Zeit, ist es danach still, und am Ende kommt der Gong.
4. Flugmodus an, Seite neu laden, Audio abspielen: es geht auch ohne Internet.
