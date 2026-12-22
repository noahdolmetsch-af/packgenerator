# Mehr Videos und freie Filme

PR (Nummer steht im PR) · 21.12.2026 · Auftrag: Noah «c» (Thread «Mehr Videos und freie Filme in Hören», Paket D aus «mehr Folgen und mehr Quellen»)

## Was ist neu
- **Zeile mit drei Teilen** unter dem Video im Reiter Videos: «YouTube · Freie Filme · Video-Podcasts». YouTube ist wie bisher der erste Teil; `#/hoeren?tab=videos&src=filme` und `&src=pods` öffnen einen anderen.
- **YouTube «Mehr Videos» lädt weiter:** zeigt erst die gefragten, und wenn alle gezeigt sind, fragt es YouTube nach der nächsten Seite (12 Videos, höchstens 4 Seiten = 48 pro Thema). Bei aufgebrauchtem Tageskontingent oder ohne Verbindung steht eine ruhige Zeile.
- **Freie Filme** (neu): Klassiker (Nosferatu, Caligari, Metropolis, Chaplin …), Stummfilme, Lehrfilme (alte Schul-, Reise- und Werbefilme der Prelinger-Sammlung), Trickfilme (Big Buck Bunny, Sintel, alte Cartoons), «Alle». Suchfeld in der gewählten Auswahl, «Mehr Filme» (12 pro Seite), Karten mit Bild; ein Tipp spielt den Film oben im Player des Internet Archive.
- **Video-Podcasts** sind ein eigener Teil mit Suchfeld; vier Folgen je Thema zuerst, «Mehr Videos» zeigt vier weitere.

## Was fällt weg oder rutscht tiefer
- Die zugeklappte Zeile «Video-Podcasts von Apple» am Ende der Seite entfällt: Die Video-Podcasts stehen jetzt im Teil «Video-Podcasts» (ein Tipp mehr, dafür mit Suche). «Meine Videos» steht weiter unter YouTube.

## Selbst entschieden
- Freie Filme nur aus ausgewählten Quellen (von Hand ausgesuchte Listen und zwei vom Archiv betreute Sammlungen), weil eine offene Suche im Archiv Unpassendes zeigt (Begründung in `docs/decisions/hoeren-filme-mehr.md`).
- Selbsterklärend und ruhig: Die Zeile mit drei Teilen steht erst unter dem Video, über dem Inhalt kommt nichts Neues; nichts Bestehendes ist schlechter geworden (YouTube öffnet wie vorher).
- Kein Stern und kein «Meine Filme» in diesem Schritt.

## Entscheide (eigene Datei `docs/decisions/hoeren-filme-mehr.md`)
- 21.12.2026: Paket D mit «c» (Noah).

## Stand im Plan (roadmap.md / vorhaben.md)
- «Mehr Folgen und mehr Quellen»: Paket D (Videos) fertig; A bis C und E laufen in eigenen Threads.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Hören › Videos: unter dem Video steht «YouTube · Freie Filme · Video-Podcasts», YouTube ist gewählt, «Mehr Videos» in einem Thema zeigt erst vier weitere, danach (nach dem zwölften) holt es neue Videos.
2. «Freie Filme» › «Stummfilme» › ein Bild tippen: der Film spielt oben; «Mehr Filme» bringt zwölf weitere; ein Wort wie «Chaplin» in das Suchfeld, Enter.
3. «Video-Podcasts» › «Bikepacking» suchen: Folgen, die Videos sind; ein Tipp auf «Ansehen» spielt sie oben.
