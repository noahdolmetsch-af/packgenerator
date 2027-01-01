// «Offene Orte auf der geplanten Route» (Noah «alles umsetzen» 01.01.2027, Idee a): one line under the map of a planned tour
export default {
  title: 'Planned tour: places you are still missing on the route',
  lead: 'Under the map of a planned tour one line names the places of your collections that the route passes and that are not in your summit book yet.',
  points: [
    { text: 'The page of a planned tour names the passes and summits on its route that are still missing in a collection of your summit book, with a link to the collections', go: { href: '#/touren', where: 'Tours › open a planned tour with a route: the line stands under the map.' } },
  ],
  small: [],
  test: [
    'Open Touren and a planned tour with a route over a pass (for example the Furkapass).',
    'Under the map one line says which place on the route is missing in «Passes over 2000 m»; tap «See the collections».',
  ],
  ohneBild: 'The change is one line of text under the map; the pictures before and after are in the pull request.',
  since: [],
  de: {
    'Planned tour: places you are still missing on the route': 'Geplante Tour: Orte, die dir auf der Route noch fehlen',
    'Under the map of a planned tour one line names the places of your collections that the route passes and that are not in your summit book yet.': 'Unter der Karte einer geplanten Tour nennt eine Zeile die Orte deiner Sammlungen, an denen die Route vorbeiführt und die noch nicht in deinem Gipfelbuch stehen.',
    'The page of a planned tour names the passes and summits on its route that are still missing in a collection of your summit book, with a link to the collections': 'Die Seite einer geplanten Tour nennt die Pässe und Gipfel auf ihrer Route, die in einer Sammlung deines Gipfelbuchs noch fehlen, mit einem Link zu den Sammlungen',
    'Tours › open a planned tour with a route: the line stands under the map.': 'Touren › eine geplante Tour mit Route öffnen: Die Zeile steht unter der Karte.',
    'Open Touren and a planned tour with a route over a pass (for example the Furkapass).': 'Öffne Touren und eine geplante Tour mit einer Route über einen Pass (zum Beispiel den Furkapass).',
    'Under the map one line says which place on the route is missing in «Passes over 2000 m»; tap «See the collections».': 'Unter der Karte sagt eine Zeile, welcher Ort auf der Route in «Pässe über 2000 m» fehlt; tippe «Sammlungen ansehen».',
    'The change is one line of text under the map; the pictures before and after are in the pull request.': 'Die Änderung ist eine Textzeile unter der Karte; die Bilder vorher und nachher stehen im Pull Request.',
  },
};
