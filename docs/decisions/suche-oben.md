# Suche: Seiten und Funktionen immer zuoberst

29.12.2026 · Auftrag: Noah im Thread «Suche bringt Funktionen und Seiten zuoberst» («die suche funktioniert noch nicht wie vom nutzer gewünscht. versetze dich in einen nutzer und stelle sicher, dass er durch die suche alle funktionen und seiten sinnvollerweise immer zuerst also zuoberst bekommt»)

- **Befund** (70 Suchwörter mit dem Backup vom 29.12., Computer 1440): bei rund 20 Wörtern («kette», «packliste», «reifen», «ski», «training», «werkstatt», «test», «tour», «fahrt», «akku», «sync» …) standen Notizen, Touren, Fahrten, Tourenbuch oder Erkenntnisse vor den Seiten und Funktionen; bei «velo», «kette», «fitbit» stand eine Seite oder Funktion vorn, die das Wort nur im Text erwähnt, vor der mit dem Wort im Namen; die Funktionen unter Ich («Fitbit-Verbindung») standen hinter drei Funktionen ohne das Wort im Namen; drei Funktionen waren alles, was man sah.
- **Entscheid:** Seiten, Funktionen und die Funktionen unter Ich stehen immer vor deinen eigenen Sachen. Das **ersetzt den Entscheid «5a» vom 30.11.2026** («Gotthard» zeigte die eigene Tour vor der Funktion «Pässe»); der Wortlaut bleibt in `docs/decisions/wohnort-suche.md`. Gibt es nur eigene Treffer, stehen sie wie bisher oben.
- Unter Seiten, Funktionen und Ich führt der Block, dessen Namen am besten zum Suchwort passen (Seiten bei Gleichstand, eine Seite zählt eine Stufe besser). In jedem Block gilt der Name vor dem Text (genau, beginnt damit, ein Wort des Namens, enthält es, nur im Text), bei gleicher Stufe der kürzere Name.
- Fünf statt drei Funktionen, «Alle n zeigen» für den Rest (vorher blieb der Rest unsichtbar).
- Enter öffnet die erste Zeile auf dem Bildschirm (jetzt die erste Seite oder Funktion, nicht mehr dein erstes eigenes Ding).
- Selbst entschieden: wer oben schon die Seite oder Funktion mit genau dem Namen hat, sieht den Rest unter «Weitere Seiten» und «Weitere Funktionen» statt zweimal «Seiten».
- **Offen, als Frage an Noah:** Wörter, die in keiner Seite und keiner Funktion vorkommen («einkehr», «hörbuch»), finden nur Nebentreffer; die Namen und Stichwörter der Funktionen müssten an diesen Stellen ergänzt werden.
