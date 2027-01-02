# Vorschläge unter einem Dach

02.01.2027 · Auftrag: Noah «1-5a» 02.01.2027 04:47, Frage 2a «Vorschläge unter einem Dach» der Skizze «Tourenplanung: der ideale Ablauf» (Thread «Alle Tourenvorschläge unter ein Dach bringen»)

- **Entscheid (Noah «2a»):** Die Vorschläge, die an mehreren Orten wohnten (Als Nächstes unter Abenteuer, Mountainbike und Ski unter Vorschläge, «Runde für mich», Neue Gemeinden unter Träume), sind **ein Bereich** mit einer Reihe von fünf Umschaltern: Für heute, Mountainbike, Skitouren, Runde, Neues. Alle alten Adressen bleiben gültig.
- **Umsetzung:** `src/lib/vorschlaege/Bereich.svelte` (die Reihe) und `bereich.js` (Adressen, welcher Umschalter leuchtet). Die Reihe steht oben auf der Seite «Für heute» (`#/trips/abenteuer/naechstes`), auf Mountainbike und Ski (`#/trips/vorschlaege`, `…/ski`) und auf «Neue Gemeinden» (`#/trips/gemeinden`). «Runde» öffnet das bestehende Fenster «Runde für mich» (`SurpriseSheet`, Weg «round») auf jeder dieser Seiten; das Fenster im Neu-Menü bleibt.
- **Navigation:** `vorschlaege` unter Abenteuer leuchtet auch für «Für heute» und «Neue Gemeinden» (`inBereich` in `nav.js`); der Chip «Als Nächstes» fällt weg (dieselbe Seite heisst jetzt «Für heute»); «Träume und Wünsche» leuchtet nicht mehr für Neue Gemeinden. Die Skiseite bleibt zugleich unter dem Reiter «Skitouren» (Klicktest B6, Noah 18.12.2026), weil das ein früherer Entscheid von Noah ist.
- **Suche:** «Als Nächstes» und «Nächstes Abenteuer» finden weiter die Seite `#/trips/abenteuer/naechstes` (`altenamen.js`), die jetzt «Für heute» heisst.
- **Ersetzt:** der Umschalter «Mountainbike | Skitouren» (`SportWahl.svelte`, Noah 01.12.2026) und der Chip «Runde für mich» unter der ersten Zeile der Tourenvorschläge; beide sind in der neuen Reihe aufgegangen.
