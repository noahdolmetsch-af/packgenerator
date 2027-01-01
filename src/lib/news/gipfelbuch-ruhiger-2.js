// «Gipfelbuch ruhiger, zweiter Teil» (Noah «alles umsetzen» 01.01.2027, Impeccable-Test Gipfelbuch): a position for a place without one, clearer numbers
export default {
  title: 'Summit book: set a position, clearer numbers',
  lead: 'A place without a position gets one on its page, and the numbers above the album and its years say more clearly what they count.',
  points: [
    { text: 'A place without a position shows on its page where it may be (the catalogue place of that name, the highest point of a ride) or takes two numbers pasted from a map app', go: { href: '#/flow/gipfelbuch/karte', where: 'Summit book › Summit map: the line under the map names the places without a position; open one.' } },
    { text: 'The years of the album say «new places» like the list does, so 2026 counts the same in both', go: { href: '#/flow/gipfelbuch' } },
    { text: 'The suggestions from your rides are one short line, and on a phone the three numbers stand in three tidy columns', go: { href: '#/flow/gipfelbuch' } },
  ],
  small: [
    { box: 'fixed', text: 'The device range («Device: 15 – 37 °C») no longer breaks in the middle', go: { href: '#/flow/gipfelbuch' } },
    { box: 'new', text: 'The night check of the numbers now also compares the summit book: new places, temperature and places without a position', go: null },
  ],
  test: [
    'Open Auswerten › Erreicht › Gipfelbuch › Map: under the map a line names the places without a position; open one and tap «Take this position».',
    'In the album each year says «n new places»; open the list: the same year says «n new».',
    'On a phone the suggestions from your rides are one line and the three numbers stand in columns.',
  ],
  ohneBild: 'The change is a short line, three columns and a new block on the page of a place; the pictures before and after are in the pull request.',
  since: [],
  de: {
    'Summit book: set a position, clearer numbers': 'Gipfelbuch: Position setzen, klarere Zahlen',
    'A place without a position gets one on its page, and the numbers above the album and its years say more clearly what they count.': 'Ein Ort ohne Position bekommt auf seiner Seite eine, und die Zahlen über dem Album und seine Jahre sagen klarer, was sie zählen.',
    'A place without a position shows on its page where it may be (the catalogue place of that name, the highest point of a ride) or takes two numbers pasted from a map app': 'Ein Ort ohne Position zeigt auf seiner Seite, wo er liegen kann (der Katalogort gleichen Namens, der höchste Punkt einer Fahrt), oder nimmt zwei Zahlen, die du aus einer Karten-App einfügst',
    'Summit book › Summit map: the line under the map names the places without a position; open one.': 'Gipfelbuch › Gipfel-Karte: Die Zeile unter der Karte nennt die Orte ohne Position; öffne einen.',
    'The years of the album say «new places» like the list does, so 2026 counts the same in both': 'Die Jahre im Album sagen «neue Orte» wie die Liste, so zählt 2026 in beiden gleich',
    'The suggestions from your rides are one short line, and on a phone the three numbers stand in three tidy columns': 'Die Vorschläge aus deinen Fahrten sind eine kurze Zeile, und am Handy stehen die drei Zahlen in drei ordentlichen Spalten',
    'The device range («Device: 15 – 37 °C») no longer breaks in the middle': 'Der Gerätewert («Gerät: 15 – 37 °C») bricht nicht mehr in der Mitte um',
    'The night check of the numbers now also compares the summit book: new places, temperature and places without a position': 'Die nächtliche Zahlen-Prüfung vergleicht jetzt auch das Gipfelbuch: neue Orte, Temperatur und Orte ohne Position',
    'Open Auswerten › Erreicht › Gipfelbuch › Map: under the map a line names the places without a position; open one and tap «Take this position».': 'Öffne Auswerten › Erreicht › Gipfelbuch › Karte: Unter der Karte nennt eine Zeile die Orte ohne Position; öffne einen und tippe «Position übernehmen».',
    'In the album each year says «n new places»; open the list: the same year says «n new».': 'Im Album sagt jedes Jahr «n neue Orte»; öffne die Liste: dasselbe Jahr sagt «n neu».',
    'On a phone the suggestions from your rides are one line and the three numbers stand in columns.': 'Am Handy sind die Vorschläge aus deinen Fahrten eine Zeile und die drei Zahlen stehen in Spalten.',
    'The change is a short line, three columns and a new block on the page of a place; the pictures before and after are in the pull request.': 'Die Änderung ist eine kurze Zeile, drei Spalten und ein neuer Block auf der Seite eines Ortes; die Bilder vorher und nachher stehen im Pull Request.',
  },
};
