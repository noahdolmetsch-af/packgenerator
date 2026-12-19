// Skitour am Vorabend und auf Heute (Skitour-Klicktest B12, Noah 19.12.2026)
export default {
  title: 'The evening before a ski tour',
  lead: 'The check on the evening before a ski tour now thinks of the avalanche transceiver, and Today names the tour once instead of twice.',
  points: [
    { text: 'On the evening before a ski tour, «Ready for tomorrow?» starts with the batteries of your avalanche transceiver (LVS) and the avalanche bulletin, and says «headlamp» instead of «lights»', go: { href: '#/pack' } },
    { text: 'When the card «My tour» already names tomorrow’s tour, the card «For tomorrow» stays away instead of saying it a second time', go: { href: '#/' } },
  ],
  small: [{ box: 'fixed', text: 'The tour suggestions on Today no longer speak only of mountain bikes', go: { href: '#/' } }],
  test: [
    'Plan a ski tour for tomorrow and open «Ready for tomorrow?» (Pack) in the evening.',
    'The first two lines are the transceiver batteries and the avalanche bulletin; the last line asks you to charge the headlamp.',
    'On Today in the evening, the tour is named in «My tour» and «For tomorrow» is not shown for the same tour.',
  ],
  since: [],
  de: {
    'The evening before a ski tour': 'Der Abend vor einer Skitour',
    'The check on the evening before a ski tour now thinks of the avalanche transceiver, and Today names the tour once instead of twice.': 'Der Check am Abend vor einer Skitour denkt jetzt ans LVS, und Heute nennt die Tour einmal statt zweimal.',
    'On the evening before a ski tour, «Ready for tomorrow?» starts with the batteries of your avalanche transceiver (LVS) and the avalanche bulletin, and says «headlamp» instead of «lights»': 'Am Abend vor einer Skitour beginnt «Bereit für morgen?» mit den Batterien deines Lawinenverschütteten-Suchgeräts (LVS) und dem Lawinenbulletin und sagt «Stirnlampe» statt «Lichter»',
    'When the card «My tour» already names tomorrow’s tour, the card «For tomorrow» stays away instead of saying it a second time': 'Nennt die Karte «Meine Tour» die Tour von morgen schon, bleibt die Karte «Für morgen» weg, statt es ein zweites Mal zu sagen',
    'The tour suggestions on Today no longer speak only of mountain bikes': 'Die Tourenvorschläge auf Heute sprechen nicht mehr nur von Mountainbikes',
    'Plan a ski tour for tomorrow and open «Ready for tomorrow?» (Pack) in the evening.': 'Plane eine Skitour für morgen und öffne am Abend «Bereit für morgen?» (Packen).',
    'The first two lines are the transceiver batteries and the avalanche bulletin; the last line asks you to charge the headlamp.': 'Die ersten zwei Zeilen sind die LVS-Batterien und das Lawinenbulletin; die letzte Zeile bittet dich, die Stirnlampe zu laden.',
    'On Today in the evening, the tour is named in «My tour» and «For tomorrow» is not shown for the same tour.': 'Auf Heute steht die Tour am Abend in «Meine Tour»; «Für morgen» zeigt dieselbe Tour nicht nochmals.',
  },
};
