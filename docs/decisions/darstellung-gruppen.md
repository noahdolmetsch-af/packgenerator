# Die Bedienung in drei Gruppen

13.12.2026 · Auftrag: Noah «4a» (Thread «Lange Seiten einklappen und vereinfachen»)

- Ich › Darstellung war am Handy 7'729 px lang, die «Bedienung» allein 4'929 px (19 Schalter hintereinander) plus 12 Schalter der Vorschläge.
- Die 19 Schalter stehen in drei Gruppen (`OPS_GROUPS` in `src/lib/bedienung.js`: Eingabe und Hilfen, Was die Seiten zeigen, Ruhe und kleine Extras); am Handy ist jede Gruppe eine Zeile mit «n von m an» (`CardFold`, Wahl gemerkt), die Vorschläge sind eine Zeile. Am Computer sind alle Gruppen offen, mit kleiner Überschrift.
- «Open the app at», «Glove mode» und «Motion» bleiben offen darüber (die Dinge, die man am häufigsten ändert).
- Die Schalter bleiben im Dokument (`keepMounted`), nur versteckt, damit alte «Was ist neu»-Hinweise und Tests sie noch finden.
- «Diktat und Fragen» und «KI im Gerät» sind am Handy ebenfalls je eine Zeile (`lk:diktat`, `lk:ki`); Ich › Darstellung am Handy: 7'729 → etwa 4'000 px.
