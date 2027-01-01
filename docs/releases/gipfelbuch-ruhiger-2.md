# Gipfelbuch: Position setzen, klarere Zahlen

PR (Nummer folgt) · 01.01.2027 · Auftrag: Noah «alles umsetzen» und «1-5a» (Thread «Gipfelbuch mit impeccable testen», Fragen 1 bis 4, alles ★)

## Was ist neu
- Ein Ort ohne Position zeigt auf seiner Seite, wo er liegen kann: der Katalogort gleichen Namens oder der höchste Punkt einer seiner Fahrten («Position übernehmen»), oder er nimmt zwei Zahlen, die du aus einer Karten-App einfügst («46.5312, 8.4123»).
- Die Gipfel-Karte nennt unter der Karte die Orte ohne Position, jeder ein Link zu seiner Seite.
- Die Jahre im Album heissen «2026 · 4 neue Orte» und zählen wie die Liste («n neu»).
- Die Zeile «n Vorschläge aus Fahrten» ist kurz und einzeilig; am Handy stehen die drei Zahlen oben in drei Spalten mit feinen Trennlinien.
- «Gerät: 15 – 37 °C» bricht nicht mehr mitten im Wert um.
- Der Zahlen-Wächter der Nacht vergleicht jetzt auch das Gipfelbuch (neue Orte, Temperatur, Orte ohne Position).

## Was fällt weg oder rutscht tiefer
- Die Zeile «Vorschläge aus deinen Fahrten» heisst «Vorschläge aus Fahrten» (kürzer, eine Zeile statt zwei).
- Die Albumjahre sagen nicht mehr «n Karten», sondern «n neue Orte».

## Selbst entschieden
- «Erstbesuch 2026» (meine ★-Wahl in Frage 3) ist als «2026 · n neue Orte» umgesetzt, weil das Wort «neu» schon in der Liste und in der Zahlenzeile steht (ein Wort für eine Sache, `docs/namen.md`).
- Position ohne Karten-Auswahl: eine Karte zum Antippen wäre ein eigener Baustein; zwei Zahlen aus einer Karten-App genügen für die wenigen Orte und brauchen kein Netz.
- Selbsterklärend? Ja: die Seite erklärt in einem Satz, warum der Ort auf der Karte fehlt und was man tun kann; nichts Neues über dem Inhalt (der Block steht unter den Besuchen und nur, wenn die Position fehlt); nichts schlechter.
- Nicht in diesem Paket: Idee a, b und c (je ein eigener PR), Zeit hoch als Linie und offene Orte auf der Route.

## Entscheide (eigene Datei `docs/decisions/gipfelbuch-ruhiger-2.md`)
- 01.01.2027: Position setzen, «neue Orte», Zahlen-Wächter Gipfelbuch

## Stand im Plan (roadmap.md / vorhaben.md)
- Gipfelbuch: Impeccable-Test F1–F9 und die vier Verbesserungen gebaut; Ideen a, b, c folgen einzeln.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Gipfelbuch › Karte: unter der Karte steht die Zeile mit den Orten ohne Position (falls es welche gibt).
2. Einen dieser Orte öffnen: unter «Position» «Position übernehmen» oder zwei Zahlen einfügen; danach verschwindet der Block und der Kopf der Karte zählt einen weniger.
3. Album: die Jahre sagen «n neue Orte», die Liste «n neu».
