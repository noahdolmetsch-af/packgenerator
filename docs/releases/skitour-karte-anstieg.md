# Skitouren-Vorschläge: echte Karte und der Anstieg im Fokus

PR · 17.12.2026 · Auftrag: Noah «1a 2a und b 3a 4a 5a» (Thread «Skitouren-Vorschläge»)

## Was ist neu
- Unter jeder Route steht eine **echte Kartenvorschau**: die Winterkarte von swisstopo mit der Linie darüber (Route des Tages, jede Karte der Gruppen, die Routenseite). Die Kacheln laden erst, wenn die Karte ins Bild kommt; ohne Netz bleibt die Linie auf ruhigem Grund.
- **Mehr Fokus auf den Anstieg**: der Aufstieg steht gross auf jeder Karte, die Zeit trägt ihre Quelle («in deinem Tempo» oder «nach SAC-Führer»). Die Routenseite hat den Kasten «Der Anstieg» mit Höhenprofil (Höhenmodell swisstopo), getönten Stücken über 30°, Anstieg, mittlerer und steilster Neigung.
- Neue Gruppe **«Wie dein üblicher Aufstieg»** (ab erfassten Skitouren, ± 150 m um deinen Wert) und im Filter ein **Von** beim Aufstieg («ab 800 m … bis 1’300 m»).
- **Jede Route steht nur in einer Gruppe**, die Zahlen der Gruppen ergeben zusammen die Routen des Filters (neue Gruppe «Weitere Routen» für den Rest). «Alle n zeigen» lädt in Schritten zu 24 weiter («Noch 24 zeigen», «60 von 372 gezeigt»), bis wirklich alle da sind.
- Die **«Karte der Vorschläge»** ist immer offen und zeigt alle Routen des Filters als Punkte (Farbe = Gruppe); ein Tipp auf einen Punkt zeigt darunter die Vorschau mit dem Aufstieg und zeichnet die Linie. Leaflet lädt erst, wenn die Karte ins Bild kommt.
- Am **Computer** ist die Seite breit: vier Spalten, vier Routen je Gruppe, die Karte der Route des Tages steht neben ihrem Text.
- Behoben: «Hängt zusammen mit: Tourenvorschläge» stand als Link auf sich selbst; «Neu für dich» stimmte bei Doppelnamen nicht («Chli Furkahorn / Klein Furkahorn»); Hütten-Karten nannten keine Anfahrt; lange Doppelnamen brachen die Karte um.
- Neu: `KartenVorschau.svelte`, `AnstiegProfil.svelte`; geändert: `SkiVorschlaege.svelte`, `SkiKarte.svelte`, `regeln.js` (Gruppen, Filter, Namen), `nav/verbindung.js`, `pages/Vorschlaege.svelte` (Breite).

## Was fällt weg oder rutscht tiefer
- Die Karte der Vorschläge ist keine zugeklappte Zeile mehr, sie steht offen unter den Gruppen (am Seitenende, Inhalt zuerst).
- Eine Route steht nicht mehr in mehreren Gruppen; die Gruppe «Etwas Neues» ist deshalb kürzer als zuvor.
- Das Fenster des Pins (Popup) fällt weg: die Vorschau steht unter der Karte.

## Selbst entschieden
- Reihenfolge der Gruppen: «Wie dein üblicher Aufstieg» zuerst (persönlich, nur mit erfassten Skitouren), «Weitere Routen» zuletzt.
- Die Karte steht nach den Gruppen (nicht über ihnen): Inhalt zuerst, und mit offenen «Alle»-Listen bleibt sie trotzdem erreichbar.
- Auf der Karte sind kleine Punkte auf einer Fläche (Canvas), damit gut tausend Routen schnell bleiben; die Linie erscheint beim Antippen.
- Quelle: «© swisstopo» steht im Bild der grossen Karten und in der Zeile am Seitenende; die kleinen Karten tragen sie nicht einzeln.
- Selbst-erklärend geprüft: eine Hauptsache pro Abschnitt, nichts Neues über dem Inhalt, die Hilfe bleibt die geschlossene Zeile; nichts ist schlechter, nur mehr Karte.

## Entscheide (eigene Datei `docs/decisions/skitour-karte-anstieg.md`)
- 17.12.2026: Noahs «1a 2a und b 3a 4a 5a».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Tourenvorschläge › Skitouren: unter der Route des Tages und jeder Karte siehst du die swisstopo-Karte mit der Linie; die Karte der Vorschläge ist offen.
2. «Hängt zusammen mit» nennt die Tourenvorschläge nicht mehr selbst.
3. «Alle n zeigen» einer Gruppe, dann «Noch 24 zeigen»: die Zahl «x von n gezeigt» wächst bis n.
4. Filter › Aufstieg ab 800 m: die Zahl der Routen sinkt, die Filterzeile sagt «800 bis 1’300 m Aufstieg».
5. Eine Route öffnen: Karte gross, darunter «Der Anstieg» mit Höhenprofil.
