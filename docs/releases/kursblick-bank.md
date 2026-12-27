# Kursblick: Depot wie bei der Bank, echter Gewinn und weitere Analysen

Auftrag: Noah «1c 2a 3 a b c 4a 5 a b c d» (27.12.2026), Entscheide in `docs/decisions/kursblick-bank.md`.

## Was ist neu
- **Käufe aus der Bank** (`bank.js`, `ListeSheet.svelte`): «Liste einlesen» versteht die Zeilen einer Bank-App (auch über Zeilenumbrüche; «Zahlung» und Überschriften werden übersprungen). Jeder Bankname bekommt einmal sein Symbol (gemerkt in `kurse.bankname`). Die eigene Liste hat eine fünfte Spalte «Tag» (`2026-12-23` oder `23.12.2026`); die Käufe stehen mit ihrem echten Tag im Journal, ohne «Eröffnung», und doppeltes Einlesen schreibt nichts zweimal.
- **Tabelle wie bei der Bank** (`BankTabelle.svelte`, `tabelle.js`): Posten mit Anzahl, Totalwert, Veränderung zum Vortag, Gewinn/Verlust (CHF und %), Preis und Einstandskurs, grösster Wert zuerst, mit Summe; ein Tipp auf die Überschrift erklärt die Spalte. Am Handy scrollt die Tabelle seitwärts, der Name bleibt stehen.
- **Echter Gewinn** (`EchterGewinn.svelte`, `echtgewinn.js`, nur für echte Depots): Gewinn nach Kurs (wie die Bank, ohne Gebühren), minus Gebühren der Käufe (eingetragene oder geschätzte), minus was alles heute zu verkaufen kosten würde (Stempelsteuer und Gebührentabelle aus «Kosten bei deiner Bank»); Stempelsatz als Standard und je Titel einstellbar (`kurse.stempel`).
- **Was wäre, wenn ich kaufe …** (`WasWaere.svelte`, `waswaere.js`) in «Dein Gesamtbild»: Gruppe, Betrag und «Bezahlt aus» (eine andere Gruppe wie Bargeld oder von ausserhalb); zeigt die Anteile vorher und nachher und den Betrag bis zum Ziel.
- **Dein Depot genauer** (`DepotAnalyse.svelte`, `depotanalyse.js`): grösster Posten, Währungen, tiefster Rückgang und Schwankung der letzten 12 Monate mit den Stücken von heute, laufende Fondskosten (TER je Fonds, `kurse.ter`) pro Jahr und über 20 Jahre bei gleichem Wert.
- **Verlauf gegen den Index** (`depotkurve.js`, Karte «Das gleiche Geld im Index» in `DepotIndex.svelte`): unter den Zahlen ein Diagramm mit dem Wert des Depots (Posten plus bisherige Dividenden) und dem gleichen Geld im SMI und im Welt-Fonds, Tag für Tag ab dem ersten Kauf; an jedem Tag eines Kaufs oder Verkaufs steht eine nummerierte Marke, darunter die Liste der Nummern mit Tag und Art.
- **Zeile auf Heute** (`heutedepot.js`, `DepotBewegungZeile.svelte` in der Tageskarte): eine ruhige Zeile, wenn die echten Depots zusammen beim letzten Schluss 2 % oder mehr gegen den Schluss davor zugelegt oder nachgegeben haben (Stücke von heute); an einem ruhigen Tag erscheint nichts. Liest nur das Journal und die gespeicherten Kurse auf dem Gerät; ohne echtes Depot wird von Kursblick nichts geladen (Tempo).

## Was fällt weg oder rutscht tiefer
- Die Liste «Posten» (Name, Stück, Durchschnittspreis, Gewinn) ist durch die Tabelle ersetzt; alle Zahlen stehen weiter da, «Durchschnittspreis» heisst jetzt Spalte «Einstandskurs».

## Selbst entschieden
- **Selbsterklärend, nicht überladen:** die neuen Karten stehen unter dem Inhalt des Depots (Content first), Einstellungen (Stempelsatz, Kostensätze) sind zugeklappt, jede Spalte erklärt sich auf Tipp.
- Stempelsteuer: Standard 0.15 %, je Titel einstellbar, weil die App nicht wissen kann, ob ein Fonds in der Schweiz oder im Ausland domiziliert ist.
- «Echter Gewinn» nur für echte Depots (Übungsdepots haben keine echten Gebühren).
- Die «Veränderung» ist der letzte Schlusskurs gegen den davor (an einem Sonntag der letzte Handelstag), nicht ein Tageswert wie bei der Bank.
- Schwelle der Zeile auf Heute: 2 % (`SCHWELLE` in `heutedepot.js`), höchstens 4 Tage alter Schluss; ein Fonds, der 2 % in einem Tag bewegt, ist kein Alltag. Nur eine Zeile, kein Hinweis über dem Inhalt (Content first: auf Heute erlaubt).
- Fertig-Regel: Absprung ist die Zeile «Kursblick» unter Ich (unverändert); leere Zustände sagen, was fehlt; Zeile in `docs/app-stand.md` ergänzt; Kursblick steht nicht in `features.js`.

## Entscheide
- 27.12.2026: Noah «1c 2a 3 a b c 4a 5 a b c d» (`docs/decisions/kursblick-bank.md`).

## Backup
- Drei neue Einstellungen (`kurse.bankname`, `kurse.stempel`, `kurse.ter`), alle klein und ohne Beträge, wie die übrigen `kurse.*` im Backup. Im Journal bleibt `quelle` für Zeilen aus einer Liste erhalten (`liste:…`), sonst keine Änderung am Format.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick › Meine Anlagen › Depot › «Liste einlesen»: Text aus der Bank-App einfügen, zu jedem Namen das Symbol eintragen, «Einlesen».
2. Die Tabelle «Posten» zeigt Anzahl, Totalwert, Gewinn/Verlust, Preis und Einstandskurs wie die Bank-App.
3. «Echter Gewinn»: trage unter «Kosten bei deiner Bank» die Stufen deiner Bank ein und stelle bei «Stempelsteuer einstellen» den Satz je Fonds ein.
4. «Dein Gesamtbild»: Gruppen und Ziele einstellen, dann «Was wäre, wenn ich kaufe …».
5. «Das gleiche Geld im Index»: unter den Zahlen das Diagramm mit den nummerierten Marken an den Kauftagen.
6. Heute: nach einem Schluss mit 2 % oder mehr Bewegung steht eine Zeile in der Tageskarte; sonst keine.
