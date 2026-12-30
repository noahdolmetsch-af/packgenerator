# Erholungsnote aus der Uhr

29.12.2026 · Auftrag: Noah «1a 2c 3c 4b 5c» auf die Analysen-Liste (Idee 4), Antwort 2c «Beides» (Thread «Erholungsnote und Langzeit-Analysen bauen»)

- Die Erholungsnote ist **kein zweites Rechenverfahren**: Sie ist die Summe der Erholungspunkte von Ruhepuls, HFV und Schlaf, die die Bereitschaft auf Heute schon zählt (`recoveryParts` in `src/lib/form.js`), plus 60, begrenzt auf 0 bis 100. Darum zeigen Heute und die Note nie verschiedene Zahlen (Regel «Neue Zahl nur an der gemeinsamen Stelle»; verworfen: eine eigene Rechnung auf `auswerten/normal.js`, weil sie eine zweite Antwort auf dieselbe Frage gäbe).
- Ohne Form und ohne «Wi gaht's»-Antworten: nur die Uhr. Darum gibt es sie an fast jedem Tag mit Uhrdaten (88 der letzten 91 Tage in Noahs Backup, gegen 29 Tage mit Akku-Antwort). Mindestens zwei der drei Werte müssen da sein, sonst keine Note.
- Der Tag der Note ist der Aufwachtag (die Nacht davor), wie bei Fitbit: Was du am Vortag getan hast, steht darum mit einem Tag Abstand.
- In den Zusammenhängen ersetzt sie nichts: Die Paare mit Schlaf, Ruhepuls und HFV bleiben. Neu sind die Paare Hebel gegen die Note am Tag danach und die Note gegen Akku, Stimmung und gefühlten Schlaf (zeigt, ob die Uhr zu deinem Gefühl passt).
- 2c «Beides» schliesst ein, die Antworten weiter zu erleichtern: dazu fragt der Thread Noah zuerst mit a/b/c (Regel 3).
