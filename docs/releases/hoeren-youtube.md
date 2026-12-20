# Hören: Video-Vorschläge von YouTube im Reiter, an der Tour und bei der Velopflege

20.12.2026 · Auftrag: Noah «ja youtube schlüssel und mehr ideen hören» und «1a danach b 2a 3a 4a 5a» (Thread «Hören mit mehr kostenlosen Inhalten ausbauen»), hier b und 3a

## Was ist neu
- **Server:** `api/lake.js?action=youtube` sucht mit Noahs kostenlosem Schlüssel (`YOUTUBE_API_KEY`, nur in Vercel «packgen») auf YouTube; höchstens 80 Suchen am Tag, eine Antwort bleibt einen Tag im Zwischenspeicher von Vercel und auf dem Gerät. Ohne Schlüssel antwortet er «kein Schlüssel», und die App zeigt nichts davon.
- **Reiter Videos:** «Von YouTube für dich» mit einem Chip pro Thema; «Ansehen» spielt oben, der Stern behält das Video unter «Meine Videos». Die Adresse `#/hoeren?tab=videos&yt=<Wort>` setzt ein Wort zuerst.
- **An der Tour:** In der Karte «Bereit für heute?» unter dem Hör-Tipp eine zugeklappte Zeile «Videos: Tipps für …» (nach Tourart).
- **Bei der Velopflege:** unter «Jetzt fällig» eine zugeklappte Zeile «Video: so geht’s, Kette» (der erste fällige Teil mit einem passenden Suchwort).
- In beiden Zeilen fragt erst ein Tipp YouTube; drei Videos spielen gleich dort, «Mehr in Hören ›» führt in den Reiter Videos.

## Was fällt weg oder rutscht tiefer
- nichts. In der Karte «Bereit für heute?» und bei der Velopflege steht je eine zugeklappte Zeile mehr.

## Selbst entschieden
- Nur allgemeine Suchwörter gehen hinaus (Tourart, Name des Teils), nie ein Tourname, Ort oder Datum.
- Keine Vorschaubilder von YouTube in den Listen: YouTube sieht nichts vor dem Tipp aufs Video.
- Die Zeilen sind zugeklappt und fragen erst beim Öffnen: Eine Suche kostet 100 der 10 000 kostenlosen Einheiten am Tag.
- Selbsterklärend, nichts überladen, nichts schlechter: je eine zugeklappte Zeile an Tour und Pflege; im Reiter ein Block mit Chips.

## Entscheide (eigene Datei `docs/decisions/hoeren-youtube.md`)
- 20.12.2026: «ja youtube schlüssel» und «3a» (Videos im Reiter, an der Tour und bei der Velopflege).

## Stand im Plan (roadmap.md / vorhaben.md)
- Hören: danach eine Liste «Als Nächstes» (4a), dann Ruhe-Klänge und eigene Atemübung (5a).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Hören › Videos: «Von YouTube für dich» zeigt Videos; ein anderer Chip zeigt andere.
2. «Ansehen» bei einem Video: Es spielt oben im Reiter.
3. Velos › Pflege bei einem Velo mit fälliger Kette: «Video: so geht’s, Kette» öffnen, ein Video antippen: Es spielt dort.
