// Klicktest «Ganze Tour-Reise», Stopp-Symbole bündeln (Noah «a) Ja, bündeln («12»)» 22.12.2026)
export default {
  title: 'Many stops on the live map: one circle with a number',
  lead: 'Zoomed out, stops that lie close together are one circle with their number; zoom in and they are single stops again.',
  points: [
    { text: 'On the live map, stops near each other are one circle with their number («12») under zoom 14; a tap on the circle zooms in', go: { href: '#/live', where: 'Live map › «Stops along the route» › zoom the map out.' } },
    { text: 'From zoom 14 on you see every stop with its symbol, as before', go: { href: '#/live' } },
  ],
  small: [],
  test: [
    'Open the live map of a ride with stops loaded («Stops along the route») and zoom out: stops that lie close together are one dark circle with a number.',
    'Tap such a circle: the map zooms in. From zoom 14 the circles are gone and every stop shows its own symbol.',
  ],
  since: [],
  ohneBild: 'The pictures show the owner\'s ride; they lie in the thread and not in the public repository.',
  de: {
    'Many stops on the live map: one circle with a number': 'Viele Stopps auf der Live-Karte: ein Kreis mit Zahl',
    'Zoomed out, stops that lie close together are one circle with their number; zoom in and they are single stops again.': 'Herausgezoomt sind Stopps, die nah beieinander liegen, ein Kreis mit ihrer Zahl; zoom hinein, und es sind wieder einzelne Stopps.',
    'On the live map, stops near each other are one circle with their number («12») under zoom 14; a tap on the circle zooms in': 'Auf der Live-Karte sind Stopps nah beieinander unter Zoom 14 ein Kreis mit ihrer Zahl («12»); ein Tipp auf den Kreis zoomt hinein',
    'Live map › «Stops along the route» › zoom the map out.': 'Live-Karte › «Stopps entlang der Strecke» › die Karte herauszoomen.',
    'From zoom 14 on you see every stop with its symbol, as before': 'Ab Zoom 14 siehst du jeden Stopp mit seinem Symbol, wie bisher',
    'Open the live map of a ride with stops loaded («Stops along the route») and zoom out: stops that lie close together are one dark circle with a number.': 'Öffne die Live-Karte einer Fahrt mit geladenen Stopps («Stopps entlang der Strecke») und zoome heraus: Stopps, die nah beieinander liegen, sind ein dunkler Kreis mit einer Zahl.',
    'Tap such a circle: the map zooms in. From zoom 14 the circles are gone and every stop shows its own symbol.': 'Tippe auf so einen Kreis: Die Karte zoomt hinein. Ab Zoom 14 sind die Kreise weg und jeder Stopp zeigt sein eigenes Symbol.',
  },
};
