// «Seen» Schritt 4 (Noah «5a und c» 23.12.2026, Thread «Seen-Challenge und Sammeln in der App»): dasselbe Ziel für Pässe, Hütten, Aussichtstürme, Hängebrücken und Wasserfälle, und «neu am Weg» in den Tourenvorschlägen
export default {
  title: 'Goals for passes, huts, towers, bridges and waterfalls',
  lead: 'Neuland now shows the same goal card for these five collections, and the tour suggestions name the new ones on the way.',
  points: [
    { text: 'On Neuland the collections Passes, Huts, Lookout towers, Suspension bridges and Waterfalls get a goal card: how many you have reached, what is new this year, and where most is missing', go: { href: '#/neuland?c=waterfalls', where: 'above the list of the collection' } },
    { text: 'A tour card says «New sight on the way» when it passes a hut, tower, bridge or waterfall you have not reached; the new filter «With a new sight» keeps only those tours', go: { href: '#/trips/vorschlaege', where: 'on a tour card under the title' } },
  ],
  small: [{ box: 'new', text: 'Towers, bridges and waterfalls come from OpenStreetMap once Neuland has loaded them; until then their card stays away' }],
  ohneBild: 'the cards look like the card «Goal: all lakes» shown before',
  test: [
    'Open Neuland and choose «Waterfalls»: the card «Goal: all waterfalls» stands above the list.',
    'Choose «Alpine passes»: the card shows how many passes you have reached and the cantons with the most still open.',
    'Open Trips › Tour suggestions: a tour that passes a hut, tower, bridge or waterfall you have not reached says «New sight on the way».',
  ],
  de: {
    'Goals for passes, huts, towers, bridges and waterfalls': 'Ziele für Pässe, Hütten, Türme, Brücken und Wasserfälle',
    'Neuland now shows the same goal card for these five collections, and the tour suggestions name the new ones on the way.': 'Neuland zeigt für diese fünf Sammlungen jetzt dieselbe Ziel-Karte, und die Tourenvorschläge nennen die neuen am Weg.',
    'On Neuland the collections Passes, Huts, Lookout towers, Suspension bridges and Waterfalls get a goal card: how many you have reached, what is new this year, and where most is missing': 'In Neuland bekommen die Sammlungen Pässe, Hütten, Aussichtstürme, Hängebrücken und Wasserfälle eine Ziel-Karte: wie viele du erreicht hast, was dieses Jahr neu ist und wo am meisten fehlt',
    'above the list of the collection': 'über der Liste der Sammlung',
    'A tour card says «New sight on the way» when it passes a hut, tower, bridge or waterfall you have not reached; the new filter «With a new sight» keeps only those tours': 'Eine Tourenkarte sagt «Neue Sehenswürdigkeit am Weg», wenn sie an einer Hütte, einem Turm, einer Brücke oder einem Wasserfall vorbeiführt, wo du noch nicht warst; der neue Filter «Mit neuer Sehenswürdigkeit» zeigt nur diese Touren',
    'Towers, bridges and waterfalls come from OpenStreetMap once Neuland has loaded them; until then their card stays away': 'Türme, Brücken und Wasserfälle kommen von OpenStreetMap, sobald Neuland sie geladen hat; bis dahin fehlt ihre Karte',
    'Open Neuland and choose «Waterfalls»: the card «Goal: all waterfalls» stands above the list.': 'Öffne Neuland und wähle «Wasserfälle»: die Karte «Ziel: alle Wasserfälle» steht über der Liste.',
    'Choose «Alpine passes»: the card shows how many passes you have reached and the cantons with the most still open.': 'Wähle «Alpenpässe»: die Karte zeigt, wie viele Pässe du erreicht hast und welche Kantone am meisten offen haben.',
    'Open Trips › Tour suggestions: a tour that passes a hut, tower, bridge or waterfall you have not reached says «New sight on the way».': 'Öffne Touren › Tourenvorschläge: eine Tour an einer Hütte, einem Turm, einer Brücke oder einem Wasserfall, wo du noch nicht warst, sagt «Neue Sehenswürdigkeit am Weg».',
  },
};
