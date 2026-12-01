# Deine Playlist auf der Meditationsseite

PR (nach Freigabe) · 30.11.2026 · Auftrag: Noah «1a 2a 3a 4a 5b» (Thread «Meditation mit YouTube-Playlist ausbauen»)

## Was ist neu
- Unter dem Timer der Meditationsseite steht die Karte «Playlist» (`src/lib/med/PlaylistCard.svelte`): eigene YouTube-Playlists oder einzelne Videos mit Namen, Link einfügen, umbenennen, entfernen mit Rückgängig. Leer sagt sie, warum, und bietet «+ Playlist» an.
- Der Player lädt erst nach dem Tipp (`youtube-nocookie`). «Nur abspielen», «Mit Playlist starten» (der Timer läuft mit; die Sitzung hat die Art «Geführt» und zählt als Meditation, leiser Endgong) und «In YouTube öffnen» (Weg für den Hintergrund bei gesperrtem Bildschirm).
- Ein ruhiger Satz «Heute vielleicht: 10 Minuten …» nach Tageszeit und Akku oder Stimmung von heute, mit «Heute nicht» und «Ausschalten».
- Offline und bei gesperrtem Bildschirm sagt die Karte ehrlich, was nicht geht.

## Was fällt weg oder rutscht tiefer
- nichts. Die Seite bekommt eine Karte dazu; der Timer-Block und der Rückblick bleiben, wo sie waren (auf dem Handy rutscht der Rückblick um die Karte tiefer).

## Selbst entschieden
- Die Playlist steht in der Einstellung `flow.medPlaylists` (nur Kennungen und Name), der Vorschlag in `flow.medSuggest`; beide liegen in `settings` und damit in jeder Sicherung. Keine neue Tabelle, keine Änderung an den Sitzungsdaten.
- Noahs eigene Playlist ist nicht im Code: er fügt den Link einmal ein (öffentliches Repo, Block 8).
- «Mit Playlist starten» nimmt die gewählte Dauer der Seite, keine Gongs dazwischen, Endgong «weiche Glocke».
- Der Satz «Heute vielleicht» steht nur in der Karte, nicht auf Heute: die Tagesempfehlung «Für heute» baut ein anderer Thread und kann `medSuggest` (`src/lib/medplaylist.js`) lesen.
- Ein Video im Player läuft nur, solange die Meditationsseite offen ist; der Timer läuft beim Seitenwechsel weiter.
- Sprungstelle (Fertig-Regel 2): die Karte steht auf der Seite, die man dafür öffnet; dazu die Kachel in «Alles hier» und die Suche («Playlist», «YouTube»). Kein eigenes «Passt hier».
- Eigene Audiodateien (Noah «5b») sind ein späterer, eigener Schritt.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 30.11.2026: Playlist-Karte, mehrere Listen, Sitzung «Geführt», Vorschlag nach Lage, Audiodateien später (siehe `docs/decisions/meditation-playlist.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- Meditation stärker nach vorn (Leitfaden): Playlist-Karte umgesetzt; Heute-Knopf über «Für heute»; eigene Audiodateien auf der Warteliste.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Meditation öffnen, unter dem Timer «+ Playlist», den eigenen Link einfügen und benennen.
2. «Nur abspielen» tippen: erst jetzt erscheint der Player. «Mit Playlist starten»: der Timer läuft mit; beenden und das Protokoll ansehen.
3. «In YouTube öffnen» tippen und mit gesperrtem Bildschirm hören (YouTube-App).
4. Umbenennen, entfernen und «Rückgängig»; «Heute nicht» blendet den Vorschlag aus.
