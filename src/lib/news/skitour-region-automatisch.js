// «Skitouren: Bulletin-Region von selbst» (Noah 22.12.2026, Karte «Region automatisch bestimmen»): the SLF region of a ski route is found from the top of the route.
export default {
  title: 'Ski routes: the bulletin region finds itself',
  lead: 'In the tour sheet of a ski route the avalanche bulletin shows the right region at once, without choosing it first.',
  points: [
    { text: 'The sheet asks the SLF for the warning region of the top of your route and shows the bulletin of that region; you can still choose another region', go: { href: '#/trips/vorschlaege/ski', where: 'Tour suggestions › Ski touring › a route › Avalanche bulletin (SLF).' } },
  ],
  small: [],
  test: [
    'Open a ski route under Trips › Tour suggestions › Ski touring and open the row «Avalanche bulletin (SLF)»: the region of the route is chosen, the bulletin text stands there and a note says the region was found from the top of the route.',
    'Choose another region in the list: the bulletin changes and stays for this device. «Automatic, from the route» goes back to the found region.',
  ],
  since: [],
  de: {
    'Ski routes: the bulletin region finds itself': 'Skirouten: die Bulletin-Region findet sich selbst',
    'In the tour sheet of a ski route the avalanche bulletin shows the right region at once, without choosing it first.': 'Im Tourenblatt einer Skiroute zeigt das Lawinenbulletin sofort die richtige Region, ohne dass du sie zuerst wählst.',
    'The sheet asks the SLF for the warning region of the top of your route and shows the bulletin of that region; you can still choose another region': 'Das Blatt fragt beim SLF die Warnregion vom Gipfel deiner Route ab und zeigt das Bulletin dieser Region; du kannst weiter eine andere Region wählen',
    'Tour suggestions › Ski touring › a route › Avalanche bulletin (SLF).': 'Tourenvorschläge › Skitouren › eine Route › Lawinenbulletin (SLF).',
    'Open a ski route under Trips › Tour suggestions › Ski touring and open the row «Avalanche bulletin (SLF)»: the region of the route is chosen, the bulletin text stands there and a note says the region was found from the top of the route.': 'Öffne unter Touren › Tourenvorschläge › Skitouren eine Skiroute und klappe die Zeile «Lawinenbulletin (SLF)» auf: die Region der Route ist gewählt, der Bulletin-Text steht da und ein Hinweis sagt, dass die Region vom Gipfel der Route bestimmt wurde.',
    'Choose another region in the list: the bulletin changes and stays for this device. «Automatic, from the route» goes back to the found region.': 'Wähle in der Liste eine andere Region: das Bulletin wechselt und bleibt auf diesem Gerät. «Automatisch, von der Route» geht zurück zur gefundenen Region.',
  },
};
