# Schmale Handys: Sortieren und Pfadzeile passen

Auftrag: Reparatur aus dem Impeccable-Test «Touren» (Thread «Touren mit impeccable prüfen», 24.12.2026) und dem täglichen Test (Sortier-Zeile bei 320 px); Reparaturen laufen ohne Frage (Regel 3 in `docs/regeln.md`).

## Was ist neu
- Touren › Vorschläge: Die Zeile «Sortieren» war bei 320 px 367 px breit und schob die Seite um 63 px seitwärts. Das Auswahlfeld darf jetzt schrumpfen (`min-width: 0`, Wort «Sortieren» bleibt ganz), bei 390 px und am Computer sieht es aus wie vorher.
- Pfadzeile (`PfadZeile.svelte`): Hat die Zeile einen mittleren Schritt vor der Seite selbst (zum Beispiel einen langen Tourennamen auf «Was war dabei»), kürzt sich nur dieser mit «…»; «Touren» vorne und das eigene Wort der Seite bleiben ganz. Vorher wurden am Handy alle drei Teile gekürzt («Tour… › … Jura da… › Was war da…»). Zeilen ohne mittleren Schritt sind unverändert.
- Neuer Test `tests/e2e/touren-schmal-pfad.spec.js` (Bereich Touren): beide Fälle; gegen die alte Fassung rot (383 px statt 320 px, «Touren» und «Was war dabei» gekürzt), gegen die neue grün.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Der Fund F6 der Impeccable-Meldung schlug «nur ‹ Tourname» am Handy vor; ich habe stattdessen die Kürz-Reihenfolge der Zeile geändert, weil das auch auf anderen Seiten mit langem Namen hilft und der Weg zurück zu «Touren» erhalten bleibt. Kein neuer Inhalt, nichts Verstecktes.
- Selbst-erklärend-Prüfung: nichts überladen, nichts schlechter; ein Teil weniger abgeschnitten.
- Kein Eintrag in `docs/app-stand.md`: die App kann nichts Neues, nur Breite und Reihenfolge der Kürzung.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine neue Entscheidung

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert; die fünf Fragen des Impeccable-Tests «Touren» warten auf Noah.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Abenteuer › Vorschläge bei 320 px Breite (Fenster schmal ziehen): Die Zeile «Sortieren» endet im Bild.
2. Eine fertige Tour mit langem Namen › «Was war dabei»: Nur der Name endet mit «…».
