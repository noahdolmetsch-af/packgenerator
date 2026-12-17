# Gipfel-Karte: Orte auf einem Punkt, Namen ohne Platz

17.12.2026 · Auftrag: Noah «einverstanden» (17.12.2026 06:15) auf den Vorschlag zu Fund F-11 der täglichen Prüfung («Ortsnamen auf der Gipfel-Karte überlappen»; Thread «Täglichen impeccable-Test um 4:40 einrichten»).

- Der alte Fehler (Namen stehen über Namen) war seit 29.11.2026 behoben (`docs/decisions/gipfel-karte-namen.md`). Übrig waren drei Dinge, die jetzt erledigt sind.
- **Orte auf einem Punkt:** Berühren sich die Ringe zweier Orte (deine oder die nächsten offenen), zeichnet die Karte einen Punkt mit kleiner Zahl («2») und einem Namen («Staffelegg +1»). Ein Tipp öffnet alle Orte dieses Punkts über der Liste. Die grauen Punkte ohne Namen bleiben einzeln. Die Rechnung steht in `clusterDots` (`src/lib/dotlabels.js`, getestet).
- **Name ohne Platz:** Eine Zeile unter der Karte sagt, wie viele Namen keinen Platz fanden («Tippe den Punkt an»); der angetippte Ort hat immer seinen Namen.
- **Ruhigerer Grund:** Der Rand der Namen ist breiter (5 statt 4), die Kartenkacheln etwas blasser (0,5 statt 0,55), damit die Namen sich von der Karte lösen.
- Der Karten-Zoom und die gezeichnete Karte (`NeulandMap`) bleiben unberührt.
