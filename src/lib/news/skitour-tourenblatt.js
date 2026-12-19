// «Das Tourenblatt» (Noah 19.12.2026 «1-4a 5b, zudem Webcams»): every free source for one ski route, on the page of the route, in closed rows with source and age.
export default {
  title: 'Ski routes: the tour sheet with all free sources',
  lead: 'The page of a ski route now carries a sheet with the avalanche bulletin of the SLF, stations, wildlife protection, trails, train, huts, the view, webcams and emergency numbers.',
  points: [
    { text: 'Under «The climb» a new sheet lists what the free sources know about the route, every row closed with one sentence, its source and its age', go: { href: '#/trips/vorschlaege/ski', where: 'Tour suggestions › Ski touring › a route.' } },
    { text: 'If the route touches a game reserve or a wildlife quiet zone, the first line says so, with the rule and the period as the authority wrote them', go: { href: '#/trips/vorschlaege/ski', where: 'Tour suggestions › Ski touring › a route › Wildlife protection.' } },
    { text: 'The sheet of your wish tours loads in the background, so it is there without internet', go: { href: '#/ski', where: 'Ski tours › Wish tours.' } },
  ],
  small: [],
  test: [
    'Open a ski route in Tour suggestions: under «The climb» stands «The tour sheet» with four short lines and closed rows below. Open «Wildlife protection», «Winter trails», «Huts and places to eat» and «Webcams».',
    'Open «Avalanche bulletin (SLF)», choose your region once: the text of the SLF appears with its time. If the bulletin cannot be loaded, a note says so and the link to the SLF stays.',
    'Open «Sources and state»: each source says ok or not reachable; «Load again» loads the sheet again. Switch the network off and open the route again: the sheet of the last visit is still there.',
  ],
  since: [],
  de: {
    'Ski routes: the tour sheet with all free sources': 'Skirouten: das Tourenblatt mit allen freien Quellen',
    'The page of a ski route now carries a sheet with the avalanche bulletin of the SLF, stations, wildlife protection, trails, train, huts, the view, webcams and emergency numbers.': 'Die Seite einer Skiroute trägt jetzt ein Blatt mit dem Lawinenbulletin des SLF, Stationen, Wildschutz, Wegen, Zug, Hütten, Aussicht, Webcams und Notfallnummern.',
    'Under «The climb» a new sheet lists what the free sources know about the route, every row closed with one sentence, its source and its age': 'Unter «Der Anstieg» listet ein neues Blatt, was die freien Quellen über die Route wissen, jede Zeile zugeklappt mit einem Satz, ihrer Quelle und ihrem Alter',
    'Tour suggestions › Ski touring › a route.': 'Tourenvorschläge › Skitouren › eine Route.',
    'If the route touches a game reserve or a wildlife quiet zone, the first line says so, with the rule and the period as the authority wrote them': 'Berührt die Route ein Jagdbanngebiet oder eine Wildruhezone, steht es in der ersten Zeile, mit Regel und Zeitraum, wie die Behörde sie schrieb',
    'Tour suggestions › Ski touring › a route › Wildlife protection.': 'Tourenvorschläge › Skitouren › eine Route › Wildschutz.',
    'The sheet of your wish tours loads in the background, so it is there without internet': 'Das Blatt deiner Wunschtouren lädt im Hintergrund, so ist es auch ohne Internet da',
    'Ski tours › Wish tours.': 'Skitouren › Wunschtouren.',
    'Open a ski route in Tour suggestions: under «The climb» stands «The tour sheet» with four short lines and closed rows below. Open «Wildlife protection», «Winter trails», «Huts and places to eat» and «Webcams».': 'Öffne in den Tourenvorschlägen eine Skiroute: unter «Der Anstieg» steht «Das Tourenblatt» mit vier Kurzzeilen und zugeklappten Zeilen darunter. Öffne «Wildschutz», «Winterwege», «Hütten und Einkehr» und «Webcams».',
    'Open «Avalanche bulletin (SLF)», choose your region once: the text of the SLF appears with its time. If the bulletin cannot be loaded, a note says so and the link to the SLF stays.': 'Öffne «Lawinenbulletin (SLF)» und wähle einmal deine Region: der Text des SLF erscheint mit seiner Zeit. Lässt sich das Bulletin nicht laden, sagt ein Hinweis es und der Link zum SLF bleibt.',
    'Open «Sources and state»: each source says ok or not reachable; «Load again» loads the sheet again. Switch the network off and open the route again: the sheet of the last visit is still there.': 'Öffne «Quellen und Stand»: jede Quelle sagt ok oder nicht erreichbar; «Neu laden» lädt das Blatt noch einmal. Schalte das Netz aus und öffne die Route noch einmal: das Blatt vom letzten Besuch ist noch da.',
  },
};
