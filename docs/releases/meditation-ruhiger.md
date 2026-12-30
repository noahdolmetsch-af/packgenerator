# Meditation: ruhiger und kürzer

PR folgt · 29.12.2026 · Auftrag: Noah «alle befunde bauen» (Thread «Meditation-Seite mit impeccable testen»)

## Was ist neu
- Am Handy steht der Rückblick (Serie, Minuten, letzte Sitzungen) direkt unter dem Timer; die Seite ist ca. 225 px kürzer (erfundene Daten 2998 statt 3223 px).
- Eine Karte «Klang und Audio» statt drei Karten (Playlist, BewusstseinsSchule, Eigene Audios).
- Die Zeile «Auf dieser Seite» ist bei Meditation weg.
- Nur «Starten» im Timer ist gefüllt; die Start-Knöpfe von Playlist und Audio sind umrandet.
- Playlist und Audio: Umbenennen und Entfernen im Menü «⋯», Hinweis zum Player zugeklappt, «+ Audio» in einer Zeile.
- «Ohne Ende»: 0:00 und «Läuft, bis du beendest»; Uhr-Vorschau am Handy kleiner.
- «Challenge starten» unter dem Rückblick; «Klänge · Ändern» springt zu «Klänge dazwischen».
- Dauern in einer Reihe, «+ n weitere Sitzungen in den letzten 7 Tagen», Yoga als ruhige Zeile, «Nächster Stern» gleich breit.

## Was fällt weg oder rutscht tiefer
- Zeile «Auf dieser Seite» bei Meditation: weg (die Seite ist kurz genug, Hilfe bleibt in «Was du hier tun kannst»).
- «Umbenennen» und «Entfernen» bei Playlist und Eigene Audios: Links → Menü «⋯» (gleiche Wirkung, mit Rückgängig).
- Challenge-Knopf: aus dem Timer → unter den Rückblick.
- Playlist, BewusstseinsSchule und Eigene Audios: drei Karten → eine Karte «Klang und Audio», am Handy unter dem Rückblick.
- Hinweis zum Player: immer sichtbar → zugeklappt.

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter: Seite beginnt mit dem Timer, Rückblick früher, weniger Karten, nichts entfällt; geprüft bei 390 und 1440 px (erfundene Daten, leer, Noahs Backup nur privat).
- Fertig-Regel: kein neuer Funktionsbaustein, daher kein neuer Eintrag in `features.js`; Leerzustand und «Als Nächstes» unverändert.
- Neues Wort «Klang und Audio» in `docs/namen.md`.

## Entscheide (eigene Datei `docs/decisions/meditation-ruhiger.md`)
- 29.12.2026: alle Funde des Impeccable-Tests bauen (Noah «alle befunde bauen»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Kein Vorhaben berührt; dient Klarheit und Auffindbarkeit.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Alltag › Meditation am Handy: unter dem Timer folgt der Rückblick, dann Challenge, Stern, «Klang und Audio», Yoga, Mehr.
2. «Ohne Ende» wählen: Uhr zeigt 0:00 und «Läuft, bis du beendest».
3. Bei der Playlist «⋯» antippen: Ändern und Löschen erscheinen; Löschen bietet Rückgängig.
4. Bei «Klänge» auf «Ändern» tippen: das Formular öffnet bei «Klänge dazwischen».
