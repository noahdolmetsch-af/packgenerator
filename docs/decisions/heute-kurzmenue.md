# Kurzmenü an jedem Teil von Heute (Paket 3 von «Heute frei anordnen»)

14.12.2026 · Auftrag: Noah «1-5a», Frage 2a: das Kurzmenü ⋯ an der Karte wird mitgebaut · Thread «Heute frei anordnen und aufräumen»

- Nur mit eigener Reihenfolge (Einstellung `homeOrder`): Rechtsklick oder langes Drücken auf einen Teil öffnet das Menü der App für genau diesen Teil: Nach oben, Nach unten, Ganz nach oben, Ausblenden, «Verschieben …» (= Fenster «Heute anpassen»).
- **Selbst entschieden:** kein sichtbarer ⋯-Knopf auf jeder Karte (Heute bliebe sonst voll; Regel «Jedes Ding hat ein ⋯» erlaubt bei dichten Streifen `button={false}`). Der sichtbare Weg bleibt der Knopf am Ende von Heute.
- **Selbst entschieden:** drei neue Wörter im Menü der App (`up`, `down`, `top`, vor «Ausblenden»); `tests/itemverbs.test.js` kennt die neue Reihenfolge.
- Das Menü erscheint immer als Fenster (`MoreActions` Eigenschaft `sheet`), am Computer in der Mitte.
