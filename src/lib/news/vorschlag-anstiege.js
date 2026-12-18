// «Anstiege bei jeder vorgeschlagenen Tour» (Noah «1a und b» 17.12.2026, Skizze «Beste Tourenplanung», Baustein B)
export default {
  title: 'Climbs on every suggested tour',
  lead: 'Each tour suggestion now lists its climbs, with length, metres up, gradient and the time up at your pace.',
  points: [
    { text: 'The card «Climbs» lists every climb of the tour: length, metres up, average and steepest gradient, how hard, the ground on it and the time up at your pace', go: { href: '#/trips/vorschlaege/sm-332', steps: [{ sel: '[data-vs-climbs-sum]' }], where: 'Trips › Dreams › Tour suggestions, open a tour; on a phone the card «Climbs» is a closed line.' } },
    { text: 'A tap on a climb lights it on the map and zooms the profile to it', go: { href: '#/trips/vorschlaege/sm-332', steps: [{ sel: '[data-vs-climb="1"]' }] } },
  ],
  small: [{ box: 'new', text: 'Sort the climbs along the tour, by metres up or by steepness' }],
  test: ['Open Trips › Dreams › Tour suggestions, open a tour and look at the card «Climbs»: the climbs of the tour are listed.', 'Tap a climb: it is lit on the map and the profile zooms in. Tap it again: the whole profile is back.'],
  since: [],
  de: {
    'Climbs on every suggested tour': 'Anstiege bei jeder vorgeschlagenen Tour',
    'Each tour suggestion now lists its climbs, with length, metres up, gradient and the time up at your pace.': 'Jeder Tourenvorschlag listet jetzt seine Anstiege, mit Länge, Höhenmetern, Steigung und der Zeit hoch in deinem Tempo.',
    'The card «Climbs» lists every climb of the tour: length, metres up, average and steepest gradient, how hard, the ground on it and the time up at your pace': 'Die Karte «Anstiege» listet jeden Anstieg der Tour: Länge, Höhenmeter, mittlere und steilste Steigung, wie schwer, der Untergrund darauf und die Zeit hoch in deinem Tempo',
    'Trips › Dreams › Tour suggestions, open a tour; on a phone the card «Climbs» is a closed line.': 'Touren › Träume › Tourenvorschläge, eine Tour öffnen; am Handy ist die Karte «Anstiege» eine geschlossene Zeile.',
    'A tap on a climb lights it on the map and zooms the profile to it': 'Ein Tipp auf einen Anstieg zeigt ihn auf der Karte und zoomt das Profil darauf',
    'Sort the climbs along the tour, by metres up or by steepness': 'Die Anstiege entlang der Tour, nach Höhenmetern oder nach Steilheit sortieren',
    'Open Trips › Dreams › Tour suggestions, open a tour and look at the card «Climbs»: the climbs of the tour are listed.': 'Öffne Touren › Träume › Tourenvorschläge, öffne eine Tour und schau die Karte «Anstiege» an: die Anstiege der Tour stehen da.',
    'Tap a climb: it is lit on the map and the profile zooms in. Tap it again: the whole profile is back.': 'Tippe einen Anstieg an: er leuchtet auf der Karte und das Profil zoomt hinein. Tippe nochmal: das ganze Profil ist zurück.',
  },
};
