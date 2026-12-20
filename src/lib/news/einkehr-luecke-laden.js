// «Einkehr»: ein Stück, für das die Kartenserver nicht geantwortet haben, gilt nicht mehr als «nichts Offenes» (Fund beim Live-Test 20.12.2026).
export default {
  title: 'A stop on the way: not loaded is not empty',
  lead: 'When the free map servers were busy for a part of the tour, the list no longer warns «nothing open» there.',
  points: [
    { text: 'A line names the part that is not loaded yet, with «Search again»; the app asks again the next time you open the tour', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › A stop on the way.' } },
  ],
  test: ['Open Tour suggestions and a long tour, scroll to «A stop on the way».', 'If a line «Not loaded yet» stands there, no warning «nothing open» names that part; «Search again» loads it.'],
  since: [],
  de: {
    'A stop on the way: not loaded is not empty': 'Einkehr: nicht geladen heisst nicht leer',
    'When the free map servers were busy for a part of the tour, the list no longer warns «nothing open» there.': 'Waren die freien Kartenserver für ein Stück der Tour besetzt, warnt die Liste dort nicht mehr «nichts Offenes».',
    'A line names the part that is not loaded yet, with «Search again»; the app asks again the next time you open the tour': 'Eine Zeile nennt das Stück, das noch nicht geladen ist, mit «Nochmals suchen»; die App fragt beim nächsten Öffnen der Tour nach.',
    'Open Tour suggestions and a long tour, scroll to «A stop on the way».': 'Öffne die Tourenvorschläge und eine lange Tour, scrolle zu «Eine Einkehr unterwegs».',
    'If a line «Not loaded yet» stands there, no warning «nothing open» names that part; «Search again» loads it.': 'Steht dort eine Zeile «Noch nicht geladen», nennt keine Warnung «nichts Offenes» dieses Stück; «Nochmals suchen» lädt es.',
    'Tour suggestions › a tour › A stop on the way.': 'Tourenvorschläge › eine Tour › Eine Einkehr unterwegs.',
  },
};
