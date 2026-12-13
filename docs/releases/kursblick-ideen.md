# Kursblick: Ideen für interessante Firmen und Branchen

Auftrag: Noah «1-4a 5b» (13.12.2026, Thread «Kursblick um interessante Märkte erweitern»), Entscheide in `docs/decisions/kursblick-ideen.md`.

## Was ist neu
- **Reiter «Ideen»** (`#/kurse/ideen`, `Ideen.svelte`): zehn Branchen als Auswahl (KI und Chips, Asien Tech, Cloud und Software, Roboter und Automation, Gesundheit und Pharma, Energie und Uran, Schweizer Qualität, Luxus und Konsum, Rüstung und Raumfahrt, Banken und Zahlungen, `branchen.js`) mit dem **Schnitt** der Firmen (12 Monate und 1 Monat, jede Firma zählt gleich) und einer Zeile je Firma: Name, Symbol, Land, Währung, kleine Linie, Veränderung 1 und 12 Monate.
- **«Merken»**: nimmt die Firma in die Märkte-Liste auf, in eine Gruppe mit dem Namen der Branche (wird angelegt, wenn es sie nicht gibt); Rückgängig; danach steht «Gemerkt». Die Entwicklung verfolgt die Person in den Märkten wie bei jedem Titel; andere Firmen trägt sie dort mit ihrem Symbol ein.
- **«Ins Beispielkonto»** (`KaufSheet.svelte`): Fenster mit Schlusskurs (in der eigenen Währung und in Franken, mit dem Wechselkurs desselben Tages), Betrag in Franken (Vorgabe 1000) und den Stück; «Übernehmen» schreibt einen Kauf am Tag des Schlusskurses ins Beispielkonto (das Depot mit der Marke «Beispiel», also die Wunschliste); gibt es noch keins, wird es mit CHF 100 000 Startkapital angelegt. Rückgängig.
- **«Ideen aus den Kursen»**: bis zu vier Sätze zur Branche aus festen Regeln (`ideen.js`): Firma auf dem höchsten Schlusskurs der letzten 12 Monate (und mindestens +10 % in 12 Monaten), Firma klar über dem Schnitt der Branche (ab 10 Prozentpunkten) und Firma weit unter ihrem 12-Monats-Hoch (ab 15 %). Eine Beobachtung ist kein Rat und sagt nichts über die Zukunft; keine KI, keine Kosten.
- **Server** (`api/_lib/kurse.js`): Kurse unter 1 werden nicht mehr auf vier Nachkommastellen gerundet, sondern auf sechs gültige Stellen. Vorher war der Won-Kurs (0,0007 statt 0,00069) bis zu 7 % ungenau, der Yen-Kurs etwa 1 %. Kurse ab 1 bleiben gleich.

## Was fällt weg oder rutscht tiefer
- nichts. Der fünfte Reiter «Ideen» steht zwischen «Meine Anlagen» und «Quellen»; die Karte «Neue Titel entdecken» bleibt am Ende von «Märkte».

## Selbst entschieden
- **Branche = Gruppe der Märkte-Liste** statt eines neuen Feldes «Branche» (Noahs «2a» wollte die Märkte-Liste erweitern): gleiche Wirkung, aber kein neues Datenformat und kein Risiko für das Backup. Wer die Gruppe umbenennt, bekommt beim nächsten «Merken» eine neue Gruppe mit dem Branchennamen.
- Das Wort «Beispielkonto» bleibt (Namensliste, ist die Wunschliste); Noah schrieb «Beispielportfolio».
- Beobachtungen und der Schnitt werden für die gewählte Branche geholt (höchstens 6 Kurse), nicht für alle Branchen auf einmal.
- Symbole, die der Kursdienst nicht kennt, zeigen «Gerade keine Kurse für diese Firma» statt einer leeren Zeile; ob jede Firma der Liste einen Kurs hat, zeigt die echte Seite.
- Fertig-Regel: Absprung ist der Reiter; leere Zustände sagen, warum sie leer sind; die Zeile in `docs/app-stand.md` ist ergänzt; Kursblick steht nicht in `features.js` (kleine App), darum keine Funktionskarte.

## Entscheide (eigene Datei `docs/decisions/kursblick-ideen.md`)
- 13.12.2026: Noah «1-4a 5b».

## Stand im Plan (roadmap.md / vorhaben.md)
- Kursblick (vorhaben.md): Ideen gebaut; Ereignistext bleibt gestrichen (Noah «nein» 07.12.2026).

## Backup
- Keine neue Einstellung und kein neues Datenformat: «Merken» schreibt in `kurse.maerkte`, «Ins Beispielkonto» in `kurse.journal`, beide wie bisher. Frisches Backup von Noah am 13.12.2026 07:53.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick › Reiter «Ideen»: die Branche «KI und Chips» zeigt Firmen mit Linie und Schnitt; «Asien Tech» zeigt Tencent, Alibaba, Samsung, Sony, Xiaomi, Meituan.
2. Bei einer Firma «Merken»: es steht «Gemerkt»; «Märkte» (Zeile darunter) zeigt die Firma in einer Gruppe mit dem Namen der Branche.
3. Bei einer Firma «Ins Beispielkonto», Betrag stehen lassen, «Übernehmen»: Kursblick › Meine Anlagen › Wunschliste zeigt die Firma im Beispielkonto. Für eine Firma aus Korea oder Japan steht der Schlusskurs in Won oder Yen und in Franken.
4. Eine Firma ohne Kurs zeigt «Gerade keine Kurse für diese Firma» (dann ist ihr Symbol dem Dienst unbekannt, bitte melden).
