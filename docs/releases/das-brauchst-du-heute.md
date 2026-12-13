# Das brauchst du heute

PR folgt · 13.12.2026 · Auftrag: Noah «1-5a» (13.12.2026), Idee 6, Thread «App stylisher machen mit Symbolen»

## Was ist neu
- Auf Heute steht unter «Heute abhaken» und «Für heute» ein kurzer Streifen **«Das brauchst du heute»** mit bis zu drei Chips: Regenjacke (wenn heute Regen kommt; Tipp öffnet «Was ziehe ich an?»), Kette (wenn ein Velo bald Öl will oder Pflege fällig ist; Tipp führt in die Pflegeliste dieses Velos) und Laden (Geräte für die nächste Tour, die noch nicht geladen sind; Tipp öffnet die Ladeliste).
- Trifft nichts zu, ist der Streifen nicht da. In der Nacht und beim Anpassen von Heute auch nicht.
- Neu: `src/lib/home/brauchst.js` (reine Auswahl), Baustein `bausteine/DasBrauchstDu.svelte`.

## Was fällt weg oder rutscht tiefer
- Nichts fällt weg. Was unter dem Streifen steht (Favoriten, «Was ist neu», der Satz) rutscht eine Chip-Zeile (44 px) tiefer, aber nur an Tagen, an denen etwas zutrifft.

## Selbst entschieden
- Selbsterklärend-Prüfung: Heute-Regel «Inhalt zuerst»: «Heute abhaken» und «Für heute» bleiben oben, der Streifen steht darunter; er rechnet nichts neu (liest das Wetter und die Zeilen von «Jetzt wichtig»); nichts überladen (höchstens drei Chips, eine Zeile, wischbar); nichts schlechter: ohne Treffer keine Spur.
- Die Chips wiederholen, was «Jetzt wichtig» weiter unten ausführlich sagt. Das ist gewollt (Überblick oben, Handlung unten); wirkt es doppelt, stoppt «Ändern».
- Der Akkustand in Prozent aus der Skizze fehlt: die App kennt nur, welche Geräte zum Laden anstehen, keinen Prozentwert.

## Entscheide (eigene Datei `docs/decisions/das-brauchst-du-heute.md`)
- 13.12.2026: Noah «1-5a», Frage 4a.

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient dem Leitsatz («Schluss mit vergessenen Regenjacken und leeren Akkus»); ändert keinen Plan.

## Prüfschritte (nach dem Merge)
1. Öffne Heute an einem Tag mit Regen: unter «Heute abhaken» steht «Das brauchst du heute» mit «Regenjacke heute»; Tipp öffnet «Was ziehe ich an?».
2. Mit einer Kette, die bald Öl will, oder Geräten zum Laden steht ein weiterer Chip; Tipp führt zur Pflege- oder Ladeliste.
3. Ein trockener Tag ohne Fälliges: kein Streifen.
