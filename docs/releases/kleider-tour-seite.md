# Die Kleider-Seite einer Tour beginnt mit der Tour

PR folgt · 29.12.2026 · Auftrag: Noah «1c 2a 3a 4a und alle Funde lösen» (Thread «Kleider packen mit impeccable testen»)

## Was ist neu
- **Zeile «Auf dieser Tour»** (F2, Noah «2a»): unter dem Tourband steht «Auf dieser Tour: 24 Kleider · Zwiebel: passt» oder «· Lücke: Hände»; ein Tipp auf die Lücke zeigt nur diese Stelle (`Wardrobe.svelte`, `onionCheck`).
- **«Noch einordnen» und «Aufräumen» nach den Schichten**, nur auf der Seite einer Tour. Ohne Tour bleibt die Reihenfolge.
- **Skitour** (F1, Noah «1c»): die Seite öffnet bei «Ski» (`SKI_USE`, `inUse` in `wardrobe.js`), das sind die Kleider mit dem Bereich Ski; was noch keine Schicht und Stelle hat, wartet unter «Noch einordnen» mit Vorschlag zum Antippen. Der Titel sagt «Kleider für Skitouren», das Band nennt statt «Kein Wetter gesetzt» die Nullgradgrenze des Tags (aus den Schneedaten der Tour). «Tauschen» einer Skitour (`swapChoices`) bietet nur Ski-Kleider an, nicht mehr Regenhosen vom Velo.
- **Abgesagte Tour** (F8): das Band sagt «Diese Tour fällt aus. Ihre Liste bleibt, wie sie war.» Auf der Seite einer Tour fehlen «Was ziehe ich heute/morgen an?» und die dunkle Karte dazu (sie meinten nie die Tour).
- **Doppelte nur einmal** (F9): das zweite Teil eines Paars, das «Aufräumen» zusammenlegt, steht nicht noch einmal unter «Noch einordnen».

## Was fällt weg oder rutscht tiefer
- «Noch einordnen» und «Aufräumen» rutschen auf der Seite einer Tour unter die Schichten (Noah «2a»).
- «Was ziehe ich heute/morgen an?» und die dunkle Karte fallen auf der Seite einer Tour weg; auf der Seite Kleider ohne Tour bleiben sie.

## Selbst entschieden
- Die Nullgradgrenze steht nur, wenn kein °C-Wert da ist und die Schneedaten den Tag kennen.
- «Ski» steht im Schalter nur auf der Seite einer Skitour und wird nicht gemerkt.
- Die Seite erklärt sich selbst, nichts ist überladen: eine Zeile kommt dazu, zwei Blöcke rutschen nach unten.

## Entscheide (eigene Datei `docs/decisions/kleider-tour-seite.md`)
- 29.12.2026: Noah «1c 2a», Reihenfolge und Skitour.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung
