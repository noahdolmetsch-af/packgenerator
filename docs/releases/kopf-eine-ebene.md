# Ein ruhigerer Seitenanfang

Auftrag: Noah «1-5a» 05.12.2026 (Thread «Design-Potenzial der App aufzeigen», Bereiche 1 und 5: «Eine Ebene pro Seite»). Ein Thema, ein PR.

## Was ist neu
- Eine Seite, die ein Ort, ein Reiter oder ein Chip ist, hat keine Pfadzeile mehr, auch wenn ihr Titel ein anderes Wort trägt («Woche › Diese Woche», «Auswerten › Woche › Wochenrückblick»). Die Reiter, Chips und die Seitenleiste sagen schon, wo man ist. Am Handy beginnt der Titel dort etwa 30 px höher (194 → 164 px).
- Auswerten › Analyse (Computer): die sechs Kacheln füllen die ganze Zeile (kein leerer Platz rechts), «Daten aus» und «Zeitraum» sind eine ruhige Zeile statt einer Karte, unter «Daten aus» sagt eine Zeile, was ein Tipp bewirkt, der Abstand zwischen Titel und Hilfezeile ist kleiner, und die Karte neben der langen Rangliste behält ihre Höhe und bleibt beim Scrollen im Bild.
- Die Karte «Verlauf» in der Übersicht heisst «Woche für Woche» («Verlauf» stand dreimal: Seitenleiste, Chip, Karte).
- Titel auf Seiten mit Stern bei 320 px Breite (Zusammenhänge, Werkzeugkasten, Tourenvorschläge) brechen nicht mehr mitten im Wort: der Titel ist dort etwas kleiner (`VeloHead.svelte`; Nachtlauf-Fund 05.12.2026, Vorrang).
- «Was du hier tun kannst» zeigt keine Zahl mehr, wenn es nur eine Sache ist (die rätselhafte «1»).

## Was fällt weg oder rutscht tiefer
- Die Pfadzeile über dem Titel auf Orten, Reitern und Chips (der Weg steht in den Reitern). Seiten darunter (Tour, Velo, Detailseiten) behalten sie.

## Selbst entschieden
- Von den drei Ebenen (Seitenleiste, Chips, Reiter) bleiben Chips und Analyse-Reiter beide stehen: sie zusammenzulegen hiesse, die Auswerten-Orte neu zu ordnen; das ist eine eigene Frage an Noah.
- Am Handy bleiben Reiter und Chips ebenfalls beide; Noah «1-5a» (2a) hiess «Reiter oder Chips, Pfadzeile nur wo sie fehlt». Ich habe die Pfadzeile gestrichen, nicht eine der beiden Reihen.
- Neuer Name «Woche für Woche» für die Karte (statt «Verlauf», weil «Verlauf» ein Reiter von Auswerten ist, `docs/namen.md`).
- Die Datenfehler der Analyse (Verschleiss, km-Summe, zwei «längste Serie») gehören dem Auswerten-Thread, nicht diesem PR.

## Entscheide (eigene Datei `docs/decisions/kopf-eine-ebene.md`)
- 05.12.2026: Pfadzeile nur dort, wo Reiter und Chips fehlen; Analyse ruhiger (Noah «1-5a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Design-Analyse 05.12.: Bereiche 1 und 5 mit diesem PR; Heute, Touren am Handy und Knöpfe folgen als eigene PRs.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Woche am Handy öffnen: unter den Chips steht gleich «Diese Woche», keine Zeile «Woche › Diese Woche».
2. Auswerten › Verlauf › Analyse am Computer: Kacheln bis zum rechten Rand, unter «Daten aus» eine Erklärzeile, die Karte «Woche für Woche».
3. Eine Tour oder ein Velo öffnen: der Weg über dem Titel steht noch.
