# Meine Filme und mehr Film-Sammlungen

PR (Nummer steht im PR) · 23.12.2026 · Auftrag: Noah «D» (Thread «Mehr Videos und freie Filme in Hören», Folge von Paket D: Stern und «Meine Filme» zusammen mit mehr Sammlungen)

## Was ist neu
- **Stern bei freien Filmen:** Jede Karte in «Freie Filme» hat ein ☆. Es behält den Film unter **«Meine Filme»** (neuer, letzter Chip der Reihe; sichtbar auch ohne Verbindung) und im Reiter **Favoriten** (neue Gruppe «Filme»; «Ansehen» öffnet den Film im Reiter Videos und spielt ihn). Gleiches ☆ nimmt ihn wieder heraus, beides mit «Rückgängig» (8 Sekunden).
- **⋯-Menü bei behaltenen Filmen:** Namen ändern und Löschen (rot, mit Rückgängig), wie bei «Meine Videos».
- **Vier neue Sammlungen** in «Freie Filme»: **Natur** (8 Filme), **Berge** (4), **Reisen** (7), **Dokumentarfilme** (7). Jeder Film wurde einzeln im Archiv geprüft (Film mit Player, frei oder in der vom Archiv betreuten Stummfilm-Sammlung, keine Nacktheit, keine Propaganda, keine Verkaufsfilme). «Alle» enthält sie mit.
- Daten: neues Feld `films` in der Einstellung `hoeren` (nur Kennung, Titel, Macher, Jahr, Minuten; der Film selbst wird nie gespeichert); es liegt im Backup.

## Was fällt weg oder rutscht tiefer
- Nichts. Die Reihe der Auswahlen ist länger (neun Chips plus «Meine Filme»); sie läuft wie bisher in Zeilen weiter.

## Selbst entschieden
- «Berge» hat nur vier Filme: Mehr fand ich im Archiv nicht, was frei, ruhig und ein Film mit Player ist. Es kann später wachsen.
- «Meine Filme» ist ein Chip der Reihe und kein Block über dem Inhalt (Inhalt zuerst); ohne behaltene Filme erklärt eine leere Ansicht, wie man einen behält.
- Selbsterklärend und ruhig: Das ☆ liegt in der Ecke des Bildes, nichts Neues über dem Inhalt; nichts Bestehendes ist schlechter geworden.

## Entscheide (eigene Datei `docs/decisions/hoeren-filme-stern.md`)
- 23.12.2026: Noah «D» (Stern und «Meine Filme» sowie mehr Sammlungen).

## Stand im Plan (roadmap.md / vorhaben.md)
- «Mehr Folgen und mehr Quellen»: Paket D (Videos) damit abgeschlossen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Hören › Videos › «Freie Filme» › «Natur»: acht Filme; ☆ bei einem tippen: Meldung «… ist jetzt unter Meine Filme» mit Rückgängig.
2. Letzter Chip «Meine Filme»: der Film steht dort; ⋯ › Namen ändern, ⋯ › Löschen (Rückgängig bringt ihn zurück).
3. Reiter Favoriten: Gruppe «Filme»; «Ansehen» spielt den Film im Reiter Videos.
