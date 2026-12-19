// «Bei dir» (Idee, Geplant, Gefahren) und gespeicherte Suchen der Tourenvorschläge (Noah «fortfahren» 18.12.2026, Skizze «Beste Tourenplanung»)
export default {
  title: 'Where a tour stands for you, and saved searches',
  lead: 'Every tour now says if it is an idea, planned or ridden, and you can keep your filters under a name.',
  points: [
    { text: 'Each tour shows if you have it as an idea, planned or ridden; the filter «With you» finds the tours that are still open', go: { href: '#/trips/vorschlaege', where: 'Trips › Dreams › Tour suggestions: the small line under the name of a tour; the filter «With you» is in the filters.' } },
    { text: 'Keep the filters you set under a name («Sunday near home») and bring them back with one tap', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › Filters: the row «Saved searches» at the top, then «Keep this search».' } },
    { text: 'A saved search can be renamed, set to the filters of now and deleted (a right click or a long press on its chip)', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › Filters › Saved searches: right click or long press on a chip.' } },
  ],
  small: [{ box: 'new', text: 'Idea, planned and ridden come from your trips; nothing new is stored for them' }],
  test: ['Open Trips › Dreams › Tour suggestions and look at the line under the name of a tour that you planned or kept: it says «Planned» or «Idea».', 'In the filters choose «With you» › «Still open»: only tours without a trip or a star stay. Then tap «Keep this search» and give it a name.', 'Tap «Reset», then your saved search: the filters are back. Right click it (or press long) and choose «Delete»: it is gone, with Undo.'],
  since: [],
  de: {
    'Where a tour stands for you, and saved searches': 'Wo eine Tour bei dir steht, und gespeicherte Suchen',
    'Every tour now says if it is an idea, planned or ridden, and you can keep your filters under a name.': 'Jede Tour sagt jetzt, ob sie eine Idee, geplant oder gefahren ist, und du kannst deine Filter unter einem Namen merken.',
    'Each tour shows if you have it as an idea, planned or ridden; the filter «With you» finds the tours that are still open': 'Jede Tour zeigt, ob du sie als Idee, geplant oder gefahren hast; der Filter «Bei dir» findet die Touren, die noch offen sind',
    'Trips › Dreams › Tour suggestions: the small line under the name of a tour; the filter «With you» is in the filters.': 'Touren › Träume › Tourenvorschläge: die kleine Zeile unter dem Namen einer Tour; der Filter «Bei dir» steht bei den Filtern.',
    'Keep the filters you set under a name («Sunday near home») and bring them back with one tap': 'Merke dir die Filter, die du eingestellt hast, unter einem Namen («Sonntag nah bei Zuhause») und hol sie mit einem Tipp zurück',
    'Tour suggestions › Filters: the row «Saved searches» at the top, then «Keep this search».': 'Tourenvorschläge › Filter: oben die Zeile «Gespeicherte Suchen», dann «Diese Suche merken».',
    'A saved search can be renamed, set to the filters of now and deleted (a right click or a long press on its chip)': 'Eine gespeicherte Suche lässt sich umbenennen, auf die jetzigen Filter setzen und löschen (Rechtsklick oder langer Druck auf ihren Chip)',
    'Tour suggestions › Filters › Saved searches: right click or long press on a chip.': 'Tourenvorschläge › Filter › Gespeicherte Suchen: Rechtsklick oder langer Druck auf einen Chip.',
    'Idea, planned and ridden come from your trips; nothing new is stored for them': 'Idee, geplant und gefahren kommen aus deinen Touren; dafür wird nichts Neues gespeichert',
    'Open Trips › Dreams › Tour suggestions and look at the line under the name of a tour that you planned or kept: it says «Planned» or «Idea».': 'Öffne Touren › Träume › Tourenvorschläge und sieh dir die Zeile unter dem Namen einer Tour an, die du geplant oder gemerkt hast: da steht «Geplant» oder «Idee».',
    'In the filters choose «With you» › «Still open»: only tours without a trip or a star stay. Then tap «Keep this search» and give it a name.': 'Wähle bei den Filtern «Bei dir» › «Noch offen»: nur Touren ohne Tour und ohne Stern bleiben. Tippe dann «Diese Suche merken» und gib ihr einen Namen.',
    'Tap «Reset», then your saved search: the filters are back. Right click it (or press long) and choose «Delete»: it is gone, with Undo.': 'Tippe «Zurücksetzen», dann deine gespeicherte Suche: die Filter sind zurück. Rechtsklick darauf (oder lang drücken) und «Löschen»: sie ist weg, mit Rückgängig.',
  },
};
