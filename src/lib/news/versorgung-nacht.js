// «Nacht auf der Tour», Noah 29.12.2026 «5d»: bringt dich der Plan nachts auf die Strecke, zeigt die Versorgungs-Karte den Chip «24 h offen»; Orte, die zu sind, wenn du ankommst, sind markiert
export default {
  title: 'Night on the tour',
  lead: 'When your plan puts you on the road at night, the supplies card shows which places never close, and marks the ones that are shut when you get there.',
  points: [
    { text: 'A chip «Open 24 h» keeps only the places that never close (petrol stations, shops open round the clock); it shows when your plan puts you on the route between 22:00 and 6:00', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Supplies along the route.' } },
    { text: 'Places that are closed when you arrive are drawn as an empty dot with a red ring on the tour map and in the elevation profile, and named «closed when you arrive»', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Elevation profile.' } },
  ],
  test: ['Open a tour with a GPX route and set the start in the fuel plan to 21:00 for this tour.', 'Under Plan › Route search the supplies: a chip «Open 24 h» appears; tap it to see only the places that never close.', 'Places that are shut at your time of arrival show a red ring on the map and in the profile.'],
  since: [],
  de: {
    'Night on the tour': 'Nacht auf der Tour',
    'When your plan puts you on the road at night, the supplies card shows which places never close, and marks the ones that are shut when you get there.': 'Bringt dich dein Plan nachts auf die Strecke, zeigt die Versorgungs-Karte, welche Orte nie schliessen, und markiert die, die zu sind, wenn du ankommst.',
    'A chip «Open 24 h» keeps only the places that never close (petrol stations, shops open round the clock); it shows when your plan puts you on the route between 22:00 and 6:00': 'Ein Chip «24 h offen» zeigt nur die Orte, die nie schliessen (Tankstellen, rund um die Uhr offene Läden); er erscheint, wenn dich dein Plan zwischen 22 und 6 Uhr auf die Strecke bringt.',
    'Places that are closed when you arrive are drawn as an empty dot with a red ring on the tour map and in the elevation profile, and named «closed when you arrive»': 'Orte, die zu sind, wenn du ankommst, stehen als leerer Punkt mit rotem Ring auf der Tourenkarte und im Höhenprofil und heissen «zu, wenn du ankommst».',
    'Open a tour with a GPX route and set the start in the fuel plan to 21:00 for this tour.': 'Öffne eine Tour mit GPX-Strecke und stelle im Verpflegungsplan für diese Tour den Start auf 21 Uhr.',
    'Under Plan › Route search the supplies: a chip «Open 24 h» appears; tap it to see only the places that never close.': 'Suche unter Planen › Strecke die Versorgung: Es erscheint ein Chip «24 h offen»; tippe darauf, um nur Orte zu sehen, die nie schliessen.',
    'Places that are shut at your time of arrival show a red ring on the map and in the profile.': 'Orte, die bei deiner Ankunft zu sind, haben einen roten Ring auf der Karte und im Profil.',
  },
};
