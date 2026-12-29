# Favoriten, aufgeräumt

PR (Nummer folgt) · 29.12.2026 · Auftrag: Noah «alle Befunde lösen» (Thread «Schnellzugriff-Seite mit impeccable testen»)

## Was ist neu
- **F1:** Die Kacheln «Oft gebraucht» und «Zuletzt gemerkt» stehen nur noch, wenn sie etwas anderes sagen als die ersten Zeilen der Liste. In einer frischen App und bei kurzen Listen fehlen sie.
- **F2:** Am Handy zeigt die Liste zuerst zehn Zeilen, «Alle N zeigen» öffnet den Rest (bis zwölf Favoriten alle). «Gruppen ordnen» steht als Chip in der Zeile «Deine Gruppen».
- **F3:** Gleiche Namen bekommen ein Wort dahinter («Training · Liste», «Training · Seite», «Tourenvorschläge · Skitouren»), in der Liste, den Kacheln, der Seitenleiste und im Stern-Fenster.
- **F4:** Der Schalter «Sterne auf den Karten» ist der Schalter der App. «Ich merken» steht nur noch einmal. Tour und «Alle Funktionen» stehen in einer Zeile.
- **F5:** Alle Abschnitte unter der Liste haben dieselbe Breite und Überschrift (`FavSection.svelte`); die Trennlinien in den Spalten liegen auf einer Höhe; die Lieblingsteile-Zeile stösst nicht mehr an das ⋯.
- **F6:** Die Chip-Reihe der Gruppen trägt die Beschriftung «Deine Gruppen».
- **F7:** «Neuer Favorit» hat sein «Schliessen» im Kopf; der Stern in der Kopfzeile ist am Handy auf der Seite Favoriten gefüllt.

## Was fällt weg oder rutscht tiefer
- Die Kacheln oben bei einer frischen App (sie sagten dasselbe wie die Liste).
- Am Handy rutschen Lieblingsteile, Orte und «Zuletzt geöffnet» um bis zu 2600 px nach oben (Noahs Backup: Seite 5283 → 2706 px).
- Das zweite «Ich merken» (Vorschlagszeile) und das untere «Schliessen» des Fensters «Neuer Favorit».

## Selbst entschieden
- Der Link «Diese Seite anpassen» am Seitenende bleibt, er gehört allen Seiten und nicht nur Favoriten.
- Das ⋯ bleibt 36×32 px am Handy (Tippflächen unter 36 px hat Noah am 24.11. abgewählt; nur gemeldet).
- Die Vorschlagszeile verschwindet, wenn dieselbe Seite schon in «Zuletzt geöffnet» steht; dort trägt die Zeile den Knopf «Merken».
- Lehre: `overflow: hidden` auf einer Liste schneidet das ⋯-Menü ab; die Trennlinien liegen darum als `border-bottom` mit `margin-bottom: -1px`.

## Entscheide (eigene Datei `docs/decisions/favoriten-aufraeumen.md`)
- 29.12.2026: Noah «alle Befunde lösen» (F1 bis F7 mit den ★-Lösungen).

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung (Klarheit und Auffindbarkeit der Seite Favoriten).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Favoriten am Handy öffnen: zehn Zeilen, «Alle N zeigen», Gruppen ordnen in der Chip-Zeile.
2. Zwei Favoriten mit gleichem Namen: jedes trägt ein Wort dahinter.
3. Am Seitenende: Schalter «Sterne auf den Karten» in App-Form.
